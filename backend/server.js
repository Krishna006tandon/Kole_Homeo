/**
 * Dr. Harsha's Homoeopathic Speciality Clinic & Counselling Center
 * Full Stack Node.js + Express Server with MongoDB, Multer Upload, Nodemailer & Razorpay
 */

const dns = require("dns");
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (e) {
  // Use system default if custom DNS cannot be set
}

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const multer = require("multer");
const Razorpay = require("razorpay");

const Appointment = require("./models/Appointment");
const Product = require("./models/Product");
const Order = require("./models/Order");
const DoctorSetting = require("./models/DoctorSetting");
const Patient = require("./models/Patient");
const Coupon = require("./models/Coupon");
const emailService = require("./services/emailService");
const { DEFAULT_PRODUCTS, DEFAULT_COUPONS } = require("./seedDefaults");
const { router: kccpaRoutes, seedKccpaIfEmpty } = require("./routes/kccpaRoutes");

const app = express();
const PORT = process.env.PORT || 5900;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kole_homeo";

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploads directory config
const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "kole-homeo-uploads")
  : path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

let dbConnectPromise = null;
let isSeeded = false;

async function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) {
    if (!isSeeded) {
      await seedDatabaseIfEmpty();
      isSeeded = true;
    }
    return;
  }

  if (!dbConnectPromise) {
    console.log("Connecting to MongoDB...");
    dbConnectPromise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 15000,
        socketTimeoutMS: 45000
      })
      .then(async () => {
        console.log("Connected to MongoDB successfully!");
        if (!isSeeded) {
          await seedDatabaseIfEmpty();
          isSeeded = true;
        }
      })
      .catch((err) => {
        dbConnectPromise = null;
        throw err;
      });
  }

  await dbConnectPromise;
}

app.use("/api", async (req, res, next) => {
  try {
    await ensureDbConnected();
    next();
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    if (req.path === "/health") return next();
    res.status(503).json({ error: "Database connection unavailable" });
  }
});

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const sanitized = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();
    cb(null, `prod_${Date.now()}_${sanitized}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error("Only image files (jpeg, jpg, png, webp, gif) are allowed"));
  }
});

// Razorpay Instance Initialization
const rzpKeyId = process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder";
const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET || "rzp_secret_placeholder";
let razorpay = null;
const isRazorpayConfigured = Boolean(rzpKeyId && rzpKeySecret && !rzpKeyId.includes("placeholder"));

if (isRazorpayConfigured) {
  try {
    razorpay = new Razorpay({ key_id: rzpKeyId, key_secret: rzpKeySecret });
    console.log("Razorpay Gateway initialized with key:", rzpKeyId);
  } catch (e) {
    console.warn("Razorpay initialization warning:", e.message);
  }
} else {
  console.log("Razorpay running in test-ready simulation mode (set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in .env for live payments).");
}

// Seed Database on initial run (singleton promise prevents concurrent race duplicates)
let seedPromise = null;
async function seedDatabaseIfEmpty() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const settingCount = await DoctorSetting.countDocuments();
      if (settingCount === 0) {
        await DoctorSetting.create({
          key: "clinic_settings",
          doctorName: "Dr. Harshalata Kole",
          clinicPhone: "+91 94056 77862",
          passcode: process.env.DOCTOR_PASSCODE || "doctor123",
          pin: process.env.DOCTOR_PIN || "1234",
          consultationFeeOnline: 500
        });
        console.log("Seeded default doctor settings into MongoDB");
      }

      const productCount = await Product.countDocuments();
      if (productCount === 0) {
        await Product.insertMany(DEFAULT_PRODUCTS);
        console.log("Seeded default wellness store products into MongoDB");
      }

      const couponCount = await Coupon.countDocuments();
      if (couponCount === 0) {
        await Coupon.insertMany(DEFAULT_COUPONS);
        console.log("Seeded default promo coupons into MongoDB");
      }

      await seedKccpaIfEmpty();
    } catch (err) {
      console.warn("Database seed warning:", err.message);
    }
  })();
  return seedPromise;
}

// ==========================================
// API ROUTES
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    app: "Dr. Harsha's Clinic Backend",
    port: PORT,
    pid: process.pid,
    uptime: Math.round(process.uptime()) + "s",
    database: {
      status: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      name: mongoose.connection.name,
      host: mongoose.connection.host
    },
    razorpay: isRazorpayConfigured ? "configured" : "simulation_mode",
    timestamp: new Date().toISOString()
  });
});

// --- IMAGE UPLOAD API ---
app.post("/api/upload", upload.single("image"), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image file provided" });
    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl, filename: req.file.filename });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PRODUCTS API ---
app.get("/api/products", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(
      products.map((p) => {
        const doc = p.toObject();
        doc.id = doc.customId || doc._id.toString();
        return doc;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const prodData = req.body;
    const customId = prodData.id || "prod-" + Date.now();
    const newProduct = new Product({ ...prodData, customId });
    await newProduct.save();
    const formatted = newProduct.toObject();
    formatted.id = formatted.customId;
    res.status(201).json(formatted);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch("/api/products/:id/toggle-stock", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({
      $or: [{ customId: id }, ...(mongoose.isValidObjectId(id) ? [{ _id: id }] : [])]
    });
    if (!product) return res.status(404).json({ error: "Product not found" });

    product.stockStatus = product.stockStatus === "in_stock" ? "out_of_stock" : "in_stock";
    await product.save();
    const formatted = product.toObject();
    formatted.id = formatted.customId;
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Product.findOneAndDelete({
      $or: [{ customId: id }, ...(mongoose.isValidObjectId(id) ? [{ _id: id }] : [])]
    });
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper to calculate next 2-digit patient ID (01, 02, ...)
async function getNextPatientId() {
  const apts = await Appointment.find({ patientId: { $ne: "" } }).select("patientId");
  const patients = await Patient.find({ patientId: { $ne: "" } }).select("patientId");
  let max = 0;
  apts.forEach((a) => {
    const n = parseInt(a.patientId, 10);
    if (!isNaN(n) && n > max) max = n;
  });
  patients.forEach((p) => {
    const n = parseInt(p.patientId, 10);
    if (!isNaN(n) && n > max) max = n;
  });
  return String(max + 1).padStart(2, "0");
}

// Get all registered & clinic patients for doctor walk-in dropdown
app.get("/api/patients/list", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const list = [];
    const seen = new Set();

    const registeredPatients = await Patient.find({}).sort({ createdAt: -1 });
    for (const p of registeredPatients) {
      let pDirty = false;
      if (!p.patientId) {
        p.patientId = await getNextPatientId();
        pDirty = true;
      }
      (p.familyMembers || []).forEach((m, idx) => {
        if (!m.patientId && p.patientId) {
          m.patientId = `${p.patientId}-${String.fromCharCode(65 + idx)}`;
          pDirty = true;
        }
      });
      if (pDirty) {
        await p.save().catch((e) => console.error("Error auto-saving patient ID:", e));
      }

      if (p.patientId && !seen.has(p.patientId)) {
        seen.add(p.patientId);
        list.push({
          id: p.patientId,
          patientId: p.patientId,
          name: p.name,
          phone: p.phone,
          email: p.email || "",
          age: "",
          type: "Registered Account",
          category: "registered",
          label: `[#${p.patientId}] ${p.name} - ${p.phone} (Registered Account)`
        });
      }

      (p.familyMembers || []).forEach((m) => {
        if (m.patientId && !seen.has(m.patientId)) {
          seen.add(m.patientId);
          list.push({
            id: m.patientId,
            patientId: m.patientId,
            name: m.name,
            phone: p.phone,
            email: p.email || "",
            age: m.age || "",
            relation: m.relation || "Family Member",
            accountHolder: p.name,
            type: `${m.relation} of ${p.name}`,
            category: "family",
            label: `[#${m.patientId}] ${m.name} (${m.relation} of ${p.name}) - ${p.phone}`
          });
        }
      });
    }

    const appointments = await Appointment.find({}).sort({ createdAt: -1 });
    appointments.forEach((a) => {
      const pId = a.patientId || "";
      if (pId && !seen.has(pId)) {
        seen.add(pId);
        list.push({
          id: pId,
          patientId: pId,
          name: a.name,
          phone: a.phone,
          email: a.email || "",
          age: a.age || "",
          type: "Past Patient",
          category: "appointment",
          label: `[#${pId}] ${a.name} - ${a.phone} (Past Patient)`
        });
      }
    });

    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Full Registered Patients Directory for Doctor Portal
app.get("/api/patients/directory", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const patients = await Patient.find({}).sort({ createdAt: -1 });
    const appointments = await Appointment.find({}).sort({ createdAt: -1 });

    const formatted = [];
    for (const p of patients) {
      let pDirty = false;
      if (!p.patientId) {
        p.patientId = await getNextPatientId();
        pDirty = true;
      }
      (p.familyMembers || []).forEach((m, idx) => {
        if (!m.patientId && p.patientId) {
          m.patientId = `${p.patientId}-${String.fromCharCode(65 + idx)}`;
          pDirty = true;
        }
      });
      if (pDirty) {
        await p.save().catch((e) => console.error("Error auto-migrating patient ID:", e));
      }

      const userApts = appointments.filter(
        (a) =>
          (p.patientId && a.patientId === p.patientId) ||
          (a.phone && a.phone === p.phone) ||
          (p.email && a.email && a.email.toLowerCase() === p.email.toLowerCase())
      );

      formatted.push({
        _id: p._id,
        patientId: p.patientId,
        name: p.name,
        phone: p.phone,
        email: p.email || "",
        city: p.city || "Akola",
        registeredAt: p.createdAt,
        familyMembers: (p.familyMembers || []).map((m) => ({
          id: m.id || m._id,
          patientId: m.patientId,
          name: m.name,
          relation: m.relation || "Family Member",
          age: m.age || "",
          gender: m.gender || ""
        })),
        appointmentsCount: userApts.length,
        lastAppointment:
          userApts.length > 0
            ? {
                date: userApts[0].date,
                service: userApts[0].service,
                status: userApts[0].status,
                timeSlot: userApts[0].timeSlot
              }
            : null
      });
    }

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search patients by 2-digit ID, Family ID (01-A), Name or Phone
app.get("/api/patients/search", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const rawQ = (req.query.q || "").trim();
    if (!rawQ) return res.json([]);

    const cleanQ = rawQ.replace(/^#/, "").trim();
    const isNumeric = /^\d+$/.test(cleanQ);

    let idRegex = null;
    let baseId = null;
    if (isNumeric && cleanQ.length <= 2) {
      const n = parseInt(cleanQ, 10);
      const padded = String(n).padStart(2, "0");
      baseId = padded;
      idRegex = new RegExp(`^(0?${n}|${padded})$`, "i");
    }

    if (cleanQ.includes("-")) {
      const parts = cleanQ.split("-");
      const rawBase = parts[0].trim();
      if (/^\d+$/.test(rawBase) && rawBase.length <= 2) {
        baseId = rawBase.padStart(2, "0");
      }
    }

    const escaped = cleanQ.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    if (!idRegex) idRegex = regex;

    const map = new Map();
    const patientFilters = [
      { name: regex },
      { phone: regex },
      { email: regex },
      { patientId: idRegex },
      { "familyMembers.name": regex },
      { "familyMembers.patientId": regex }
    ];
    if (baseId) patientFilters.push({ patientId: baseId });

    const patients = await Patient.find({ $or: patientFilters });
    for (const p of patients) {
      let pDirty = false;
      if (!p.patientId) {
        p.patientId = await getNextPatientId();
        pDirty = true;
      }
      (p.familyMembers || []).forEach((m, idx) => {
        if (!m.patientId && p.patientId) {
          m.patientId = `${p.patientId}-${String.fromCharCode(65 + idx)}`;
          pDirty = true;
        }
      });
      if (pDirty) await p.save().catch(() => {});

      const primaryMatches =
        regex.test(p.name) ||
        regex.test(p.phone) ||
        regex.test(p.email) ||
        idRegex.test(p.patientId) ||
        cleanQ.toLowerCase() === (p.patientId || "").toLowerCase() ||
        (p.patientId && cleanQ && p.patientId.replace(/^0+/, "") === cleanQ.replace(/^0+/, ""));

      if (primaryMatches && p.patientId && !cleanQ.includes("-")) {
        map.set(p.patientId, {
          patientId: p.patientId,
          name: p.name,
          phone: p.phone,
          email: p.email || "",
          age: "",
          isRegistered: true,
          type: "Registered Patient Account",
          lastService: "Self-Registered Account (Ready for Consultation)"
        });
      }

      (p.familyMembers || []).forEach((m) => {
        const mId = (m.patientId || "").toLowerCase();
        const targetQ = cleanQ.toLowerCase();
        const memberMatches =
          regex.test(m.name) ||
          regex.test(m.patientId) ||
          mId === targetQ ||
          mId.replace(/^0+/, "") === targetQ.replace(/^0+/, "") ||
          (baseId && mId.startsWith(baseId.toLowerCase()));
        if (memberMatches && m.patientId) {
          map.set(m.patientId, {
            patientId: m.patientId,
            name: m.name,
            phone: p.phone,
            email: p.email || "",
            age: m.age || "",
            relation: m.relation || "Family Member",
            accountHolder: p.name,
            isRegistered: true,
            type: `${m.relation} of ${p.name}`
          });
        }
      });
    }

    const aptFilters = [{ name: regex }, { phone: regex }, { patientId: idRegex }];
    if (baseId) aptFilters.push({ patientId: new RegExp(`^${baseId}`, "i") });

    const aptMatches = await Appointment.find({ $or: aptFilters }).sort({ createdAt: -1 });
    aptMatches.forEach((m) => {
      const key = m.patientId || m.phone || m.name;
      if (!map.has(key)) {
        map.set(key, {
          patientId: m.patientId || "01",
          name: m.name,
          phone: m.phone,
          email: m.email || "",
          age: m.age || "",
          lastConcern: m.concern || "",
          lastService: m.service || "",
          bookingFor: m.bookingFor || "Self"
        });
      }
    });

    res.json(Array.from(map.values()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- COUPON HELPER & APIs ---
async function validateAndCalculateCoupon({ code, amount, context = "all" }) {
  const normalizedCode = (code || "").trim().toUpperCase();
  if (!normalizedCode) return { valid: false, error: "Please enter a coupon code." };

  const baseAmount = Math.max(0, Number(amount) || 0);
  const coupon = await Coupon.findOne({ code: normalizedCode });
  if (!coupon) return { valid: false, error: "Invalid coupon code. Please check and try again." };
  if (!coupon.isActive) return { valid: false, error: "This coupon is currently paused or inactive." };

  if (coupon.expiresAt) {
    const expiryEnd = new Date(coupon.expiresAt);
    expiryEnd.setHours(23, 59, 59, 999);
    if (expiryEnd < new Date()) return { valid: false, error: "This coupon has expired." };
  }

  if (coupon.usageLimit && coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, error: "This coupon has reached its maximum usage limit." };
  }

  if (coupon.applicableTo !== "all" && context !== "all" && coupon.applicableTo !== context) {
    const targetLabel = coupon.applicableTo === "products" ? "Clinic Store Products" : "Consultations / Appointments";
    return { valid: false, error: `Coupon ${coupon.code} is only valid for ${targetLabel}.` };
  }

  if (coupon.minOrderAmount && baseAmount < coupon.minOrderAmount) {
    return { valid: false, error: `Minimum amount of ₹${coupon.minOrderAmount} required to apply ${coupon.code}.` };
  }

  let discountAmount = 0;
  if (coupon.discountType === "percentage") {
    discountAmount = Math.round((baseAmount * coupon.discountValue) / 100);
    if (coupon.maxDiscount && coupon.maxDiscount > 0) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  } else {
    discountAmount = Number(coupon.discountValue) || 0;
  }

  discountAmount = Math.max(0, Math.min(discountAmount, baseAmount));
  const finalAmount = Math.max(0, baseAmount - discountAmount);

  return {
    valid: true,
    coupon: {
      id: coupon._id.toString(),
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount,
      minOrderAmount: coupon.minOrderAmount,
      applicableTo: coupon.applicableTo
    },
    originalAmount: baseAmount,
    discountAmount,
    finalAmount
  };
}

async function incrementCouponUsage(code) {
  if (!code) return null;
  const normalizedCode = String(code).trim().toUpperCase();
  return Coupon.findOneAndUpdate(
    {
      code: normalizedCode,
      $or: [
        { usageLimit: null },
        { usageLimit: { $lte: 0 } },
        { $expr: { $lt: ["$usedCount", "$usageLimit"] } }
      ]
    },
    { $inc: { usedCount: 1 } },
    { new: true }
  );
}

app.get("/api/coupons", async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(
      coupons.map((c) => {
        const doc = c.toObject();
        doc.id = doc._id.toString();
        return doc;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/coupons/active", async (req, res) => {
  try {
    const context = (req.query.context || "all").toLowerCase();
    const now = new Date();
    const coupons = await Coupon.find({ isActive: true, isPublic: true }).sort({ createdAt: -1 });
    const validCoupons = coupons
      .filter((c) => {
        if (c.expiresAt) {
          const exp = new Date(c.expiresAt);
          exp.setHours(23, 59, 59, 999);
          if (exp < now) return false;
        }
        if (c.usageLimit && c.usageLimit > 0 && c.usedCount >= c.usageLimit) return false;
        if (context !== "all" && c.applicableTo !== "all" && c.applicableTo !== context) return false;
        return true;
      })
      .map((c) => ({
        id: c._id.toString(),
        code: c.code,
        description: c.description,
        discountType: c.discountType,
        discountValue: c.discountValue,
        maxDiscount: c.maxDiscount,
        minOrderAmount: c.minOrderAmount,
        applicableTo: c.applicableTo,
        expiresAt: c.expiresAt
      }));
    res.json(validCoupons);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/coupons/validate", async (req, res) => {
  try {
    const { code, amount, context } = req.body;
    const result = await validateAndCalculateCoupon({ code, amount, context: context || "all" });
    if (!result.valid) return res.status(400).json(result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ valid: false, error: err.message });
  }
});

app.post("/api/coupons", async (req, res) => {
  try {
    const { code, description, discountType, discountValue, maxDiscount, minOrderAmount, applicableTo, usageLimit, expiresAt, isPublic } = req.body;
    const cleanCode = (code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!cleanCode || cleanCode.length < 3) {
      return res.status(400).json({ error: "Coupon code must be at least 3 alphanumeric characters." });
    }
    const type = discountType === "flat" ? "flat" : "percentage";
    const value = Number(discountValue);
    if (!value || value <= 0) return res.status(400).json({ error: "Discount value must be greater than 0." });
    if (type === "percentage" && value > 100) return res.status(400).json({ error: "Percentage discount cannot exceed 100%." });

    const existing = await Coupon.findOne({ code: cleanCode });
    if (existing) return res.status(400).json({ error: `Coupon code "${cleanCode}" already exists.` });

    const newCoupon = new Coupon({
      code: cleanCode,
      description: (description || "").trim(),
      discountType: type,
      discountValue: value,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      minOrderAmount: minOrderAmount ? Number(minOrderAmount) : 0,
      applicableTo: ["all", "products", "appointments"].includes(applicableTo) ? applicableTo : "all",
      usageLimit: usageLimit ? Number(usageLimit) : null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      isActive: true,
      isPublic: isPublic !== false
    });
    await newCoupon.save();
    const formatted = newCoupon.toObject();
    formatted.id = formatted._id.toString();
    res.status(201).json({ success: true, coupon: formatted });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch("/api/coupons/:id/toggle", async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) return res.status(404).json({ error: "Coupon not found" });
    coupon.isActive = !coupon.isActive;
    await coupon.save();
    const formatted = coupon.toObject();
    formatted.id = formatted._id.toString();
    res.json({ success: true, coupon: formatted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/coupons/:id", async (req, res) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Coupon deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- APPOINTMENTS API ---
app.get("/api/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(
      appointments.map((a) => {
        const doc = a.toObject();
        doc.id = doc._id.toString();
        return doc;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/appointments", async (req, res) => {
  try {
    const data = { ...req.body };
    const cleanPhone = (data.phone || "").trim();
    const cleanEmail = (data.email || "").toLowerCase().trim();
    const cleanName = (data.name || "").trim();

    let existingPatient = null;
    if (cleanPhone || cleanEmail) {
      existingPatient = await Patient.findOne({
        $or: [...(cleanPhone ? [{ phone: cleanPhone }] : []), ...(cleanEmail ? [{ email: cleanEmail }] : [])]
      });
    }

    if (!data.patientId) {
      if (existingPatient && existingPatient.patientId) {
        data.patientId = existingPatient.patientId;
      } else if (cleanPhone) {
        const existingApt = await Appointment.findOne({ phone: cleanPhone, patientId: { $ne: "" } }).sort({ createdAt: -1 });
        data.patientId = existingApt && existingApt.patientId ? existingApt.patientId : await getNextPatientId();
      } else {
        data.patientId = await getNextPatientId();
      }
    }

    let appliedCoupon = null;
    if (data.couponCode && String(data.couponCode).trim()) {
      let baseFee = Number(data.originalAmount);
      if (!baseFee || baseFee <= 0) {
        const settings = await DoctorSetting.findOne({ key: "clinic_settings" }).catch(() => null);
        baseFee = settings && settings.consultationFeeOnline ? Number(settings.consultationFeeOnline) : 500;
      }

      const couponCheck = await validateAndCalculateCoupon({
        code: data.couponCode,
        amount: baseFee,
        context: "appointments"
      });
      if (!couponCheck.valid) return res.status(400).json({ error: couponCheck.error });

      appliedCoupon = couponCheck;
      data.couponCode = couponCheck.coupon.code;
      data.originalAmount = couponCheck.originalAmount;
      data.discountAmount = couponCheck.discountAmount;
      data.paymentAmount = couponCheck.finalAmount;
      if (couponCheck.finalAmount === 0 && (!data.paymentStatus || data.paymentStatus === "Unpaid" || data.paymentStatus === "Pay at Clinic")) {
        data.paymentStatus = "Paid (Razorpay)";
      }
    }

    const apt = new Appointment(data);
    await apt.save();
    if (appliedCoupon) await incrementCouponUsage(appliedCoupon.coupon.code);

    const formatted = apt.toObject();
    formatted.id = formatted._id.toString();

    let accountCreated = false;
    let tempPassword = "";
    const isFamilySubId = data.patientId && data.patientId.includes("-");
    if (!existingPatient && !isFamilySubId && cleanPhone) {
      try {
        const phoneDigits = cleanPhone.replace(/\D/g, "");
        const phoneSuffix = phoneDigits.slice(-4) || String(Math.floor(1000 + Math.random() * 9000));
        tempPassword = `Harsha@${phoneSuffix}`;
        const patientAccountEmail = cleanEmail || `${phoneDigits}@harsha.clinic`;

        const newPatient = new Patient({
          customId: "pat-" + Date.now(),
          patientId: data.patientId,
          name: cleanName || "Walk-in Patient",
          email: patientAccountEmail,
          phone: cleanPhone,
          password: tempPassword,
          address: data.address || "",
          city: "Akola"
        });
        await newPatient.save();
        accountCreated = true;

        if (cleanEmail && cleanEmail.includes("@") && !cleanEmail.endsWith("@harsha.clinic")) {
          emailService.sendWalkInPatientAccountEmail(newPatient, apt, tempPassword).catch((e) => console.error("Walk-in Email Error:", e));
        }
      } catch (accErr) {
        console.error("Auto-create patient account error:", accErr);
      }
    }

    emailService.sendAppointmentEmails(apt).catch((e) => console.error("Appointment Email Error:", e));

    res.status(201).json({
      ...formatted,
      accountCreated,
      assignedPatientId: data.patientId,
      tempPassword: accountCreated ? tempPassword : null
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch("/api/appointments/:id/status", async (req, res) => {
  try {
    const { status, statusNote } = req.body;
    const apt = await Appointment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!apt) return res.status(404).json({ error: "Appointment not found" });
    const formatted = apt.toObject();
    formatted.id = formatted._id.toString();
    emailService.sendAppointmentStatusUpdateEmail(apt, statusNote || "").catch((e) => console.error("Status Email Error:", e));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch("/api/appointments/:id/notes", async (req, res) => {
  try {
    const apt = await Appointment.findByIdAndUpdate(req.params.id, { doctorNotes: req.body.doctorNotes }, { new: true });
    if (!apt) return res.status(404).json({ error: "Appointment not found" });
    const formatted = apt.toObject();
    formatted.id = formatted._id.toString();
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/appointments/:id", async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Appointment deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/appointments/export/csv", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    let csv = "Patient ID,Patient Name,Phone,Email,Age,Service,Preferred Date,Time Slot,Status,Payment Status,Concern,Doctor Notes,Booking Date\n";
    appointments.forEach((a) => {
      const row = [
        `"${a.patientId || ""}"`,
        `"${(a.name || "").replace(/"/g, '""')}"`,
        `"${a.phone || ""}"`,
        `"${a.email || ""}"`,
        a.age || "",
        `"${(a.service || "").replace(/"/g, '""')}"`,
        `"${a.date || ""}"`,
        `"${a.timeSlot || ""}"`,
        `"${a.status || ""}"`,
        `"${a.paymentStatus || ""}"`,
        `"${(a.concern || "").replace(/"/g, '""')}"`,
        `"${(a.doctorNotes || "").replace(/"/g, '""')}"`,
        `"${a.createdAt ? a.createdAt.toISOString() : ""}"`
      ];
      csv += row.join(",") + "\n";
    });
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=harsha_clinic_appointments_${Date.now()}.csv`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RAZORPAY PAYMENT GATEWAY API ---
app.get("/api/payment/config", (req, res) => {
  res.json({ key: rzpKeyId, isConfigured: isRazorpayConfigured });
});

app.post("/api/payment/create-order", async (req, res) => {
  try {
    const { amount, title, type, customerPhone, appointmentId, productId, couponCode } = req.body;

    let baseAmount = Number(amount) || 0;
    if (type === "product" && productId) {
      const dbProd = await Product.findOne({
        $or: [{ customId: productId }, ...(mongoose.isValidObjectId(productId) ? [{ _id: productId }] : [])]
      });
      if (dbProd && dbProd.price) baseAmount = Number(dbProd.price);
    } else if (type === "appointment") {
      const settings = await DoctorSetting.findOne({ key: "clinic_settings" });
      baseAmount = settings && settings.consultationFeeOnline ? Number(settings.consultationFeeOnline) : baseAmount || 500;
    }

    let finalAmount = baseAmount;
    let discountAmount = 0;
    let validatedCode = "";

    if (couponCode && String(couponCode).trim()) {
      const couponRes = await validateAndCalculateCoupon({
        code: couponCode,
        amount: baseAmount,
        context: type === "product" ? "products" : type === "appointment" ? "appointments" : "all"
      });
      if (!couponRes.valid) return res.status(400).json({ success: false, error: couponRes.error });
      finalAmount = couponRes.finalAmount;
      discountAmount = couponRes.discountAmount;
      validatedCode = couponRes.coupon.code;
    }

    if (finalAmount === 0 && validatedCode) {
      return res.json({
        success: true,
        isFree: true,
        orderId: `order_free_${Date.now()}`,
        amount: 0,
        originalAmount: baseAmount,
        discountAmount,
        finalAmount: 0,
        couponCode: validatedCode,
        currency: "INR",
        key: rzpKeyId,
        isSimulation: true
      });
    }

    const amountInPaise = Math.round(finalAmount * 100);
    if (!amountInPaise || amountInPaise < 100) {
      return res.status(400).json({ error: "Invalid payment amount (Minimum ₹1)" });
    }

    if (razorpay) {
      const order = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        notes: {
          title: title || "Dr. Harsha's Clinic Payment",
          type: type || "general",
          customerPhone: customerPhone || "",
          appointmentId: appointmentId || "",
          productId: productId || "",
          couponCode: validatedCode || ""
        }
      });
      return res.json({
        success: true,
        orderId: order.id,
        amount: order.amount,
        originalAmount: baseAmount,
        discountAmount,
        finalAmount,
        couponCode: validatedCode,
        currency: order.currency,
        key: rzpKeyId,
        isSimulation: false
      });
    }

    res.json({
      success: true,
      orderId: `order_sim_${Date.now()}`,
      amount: amountInPaise,
      originalAmount: baseAmount,
      discountAmount,
      finalAmount,
      couponCode: validatedCode,
      currency: "INR",
      key: rzpKeyId,
      isSimulation: true
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/payment/verify", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      type,
      productId,
      productTitle,
      amount,
      originalAmount,
      discountAmount,
      couponCode,
      customerName,
      customerPhone,
      customerAddress,
      appointmentId
    } = req.body;

    const isFreeOrder = razorpay_order_id && String(razorpay_order_id).startsWith("order_free_");
    if (isRazorpayConfigured && razorpay_signature && !isFreeOrder) {
      const generatedSignature = crypto
        .createHmac("sha256", rzpKeySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      if (generatedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false, error: "Payment verification failed: Invalid signature" });
      }
    }

    if (type === "product") {
      let baseAmount = Number(originalAmount) || Number(amount) || 0;
      if (productId) {
        const dbProd = await Product.findOne({
          $or: [{ customId: productId }, ...(mongoose.isValidObjectId(productId) ? [{ _id: productId }] : [])]
        });
        if (dbProd && dbProd.price) baseAmount = Number(dbProd.price);
      }

      let finalAmount = Number(amount) || baseAmount;
      let finalDiscount = Number(discountAmount) || 0;
      let validatedCode = "";

      if (couponCode && String(couponCode).trim()) {
        const couponRes = await validateAndCalculateCoupon({ code: couponCode, amount: baseAmount, context: "products" });
        if (!couponRes.valid) return res.status(400).json({ success: false, error: couponRes.error });
        finalAmount = couponRes.finalAmount;
        finalDiscount = couponRes.discountAmount;
        validatedCode = couponRes.coupon.code;
        await incrementCouponUsage(validatedCode);
      }

      if (isFreeOrder && finalAmount !== 0) {
        return res.status(400).json({ success: false, error: "Invalid free order amount." });
      }

      const newOrder = new Order({
        orderId: `ORD-${Date.now()}`,
        productTitle: productTitle || "Clinic Wellness Remedy",
        productId: productId || "",
        amount: finalAmount,
        originalAmount: baseAmount,
        discountAmount: finalDiscount,
        couponCode: validatedCode,
        customerName: customerName || "Customer",
        customerPhone: customerPhone || "",
        customerAddress: customerAddress || "",
        customerEmail: req.body.customerEmail || req.body.email || "",
        paymentMethod: "Razorpay (UPI/Cards)",
        paymentStatus: "Completed",
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id || (isFreeOrder ? `coupon_100_${Date.now()}` : `pay_${Date.now()}`)
      });
      await newOrder.save();
      emailService.sendProductOrderEmails(newOrder).catch((e) => console.error("Order Email Error:", e));
      return res.json({ success: true, message: "Product payment verified and order created!", order: newOrder });
    }

    if (appointmentId && mongoose.isValidObjectId(appointmentId)) {
      const updateObj = {
        paymentStatus: "Paid (Razorpay)",
        paymentAmount: Number(amount) || 500,
        paymentId: razorpay_payment_id || `pay_${Date.now()}`
      };
      if (couponCode) {
        updateObj.couponCode = String(couponCode).trim().toUpperCase();
        updateObj.originalAmount = Number(originalAmount) || 500;
        updateObj.discountAmount = Number(discountAmount) || 0;
        await incrementCouponUsage(updateObj.couponCode);
      }
      await Appointment.findByIdAndUpdate(appointmentId, updateObj);
    }

    res.json({ success: true, message: "Payment verified successfully!", paymentId: razorpay_payment_id || `pay_sim_${Date.now()}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DOCTOR SETTINGS API ---
app.get("/api/settings", async (req, res) => {
  try {
    let settings = await DoctorSetting.findOne({ key: "clinic_settings" });
    if (!settings) {
      settings = await DoctorSetting.create({
        key: "clinic_settings",
        doctorName: "Dr. Harshalata Kole",
        clinicPhone: "+91 94056 77862",
        passcode: "doctor123",
        pin: "1234",
        consultationFeeOnline: 500
      });
    }
    res.json({
      doctorName: settings.doctorName,
      clinicPhone: settings.clinicPhone,
      consultationFeeOnline: settings.consultationFeeOnline,
      passcodeHint: "Configured (Hidden)"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/settings/update", async (req, res) => {
  try {
    const { doctorName, clinicPhone, passcode, pin, consultationFeeOnline } = req.body;
    let settings = await DoctorSetting.findOne({ key: "clinic_settings" });
    if (!settings) settings = new DoctorSetting({ key: "clinic_settings" });

    if (doctorName) settings.doctorName = doctorName;
    if (clinicPhone) settings.clinicPhone = clinicPhone;
    if (passcode) settings.passcode = passcode;
    if (pin) settings.pin = pin;
    if (consultationFeeOnline) settings.consultationFeeOnline = Number(consultationFeeOnline);

    await settings.save();
    res.json({ success: true, message: "Doctor credentials & settings updated successfully in MongoDB!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PATIENT AUTH & DASHBOARD API ---
app.post("/api/patient/register", async (req, res) => {
  try {
    const { name, email, phone, password, address, city } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email and password are required" });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await Patient.findOne({ email: cleanEmail });
    if (existing) return res.status(400).json({ error: "An account with this email already exists. Please log in." });

    let patientId = "";
    if (phone) {
      const existingApt = await Appointment.findOne({ phone: phone.trim(), patientId: { $ne: "" } });
      if (existingApt && existingApt.patientId) patientId = existingApt.patientId;
    }
    if (!patientId) patientId = await getNextPatientId();

    const patient = new Patient({
      customId: "pat-" + Date.now(),
      patientId,
      name,
      email: cleanEmail,
      phone: phone || "",
      password,
      address: address || "",
      city: city || "Akola"
    });
    await patient.save();
    emailService.sendPatientWelcomeEmail(patient).catch((e) => console.error("Welcome email error:", e));

    const patientData = patient.toObject();
    delete patientData.password;
    res.status(201).json({
      success: true,
      message: "Registration successful! Welcome to Dr. Harsha's Clinic.",
      patient: patientData
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/patient/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email or Patient ID and password are required" });

    const cleanInput = email.trim();
    const isId = /^\d+$/.test(cleanInput.replace(/^#/, "")) && cleanInput.replace(/^#/, "").length <= 3;
    let patient = null;

    if (isId) {
      const pId = cleanInput.replace(/^#/, "").padStart(2, "0");
      patient = await Patient.findOne({ patientId: pId });
    }
    if (!patient) patient = await Patient.findOne({ email: cleanInput.toLowerCase() });
    if (!patient && /^\d{10}$/.test(cleanInput.replace(/\D/g, ""))) {
      patient = await Patient.findOne({ phone: cleanInput.replace(/\D/g, "") });
    }

    if (!patient || patient.password !== password) {
      return res.status(401).json({ error: "Invalid credentials. Please check your Email / Patient ID and password." });
    }

    if (!patient.patientId) {
      patient.patientId = await getNextPatientId();
      await patient.save();
    }

    const patientData = patient.toObject();
    delete patientData.password;
    res.json({ success: true, message: "Logged in successfully!", token: "pat_session_" + Date.now(), patient: patientData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/patient/dashboard", async (req, res) => {
  try {
    const { email, phone } = req.query;
    if (!email && !phone) return res.status(400).json({ error: "Email or phone is required" });

    const cleanEmail = email ? email.toLowerCase().trim() : "";
    const cleanPhone = phone ? phone.trim() : "";

    const patient = cleanEmail ? await Patient.findOne({ email: cleanEmail }) : cleanPhone ? await Patient.findOne({ phone: cleanPhone }) : null;
    if (patient) {
      let patientDirty = false;
      if (!patient.patientId) {
        patient.patientId = await getNextPatientId();
        patientDirty = true;
      }
      (patient.familyMembers || []).forEach((m, idx) => {
        if (!m.patientId) {
          m.patientId = `${patient.patientId}-${String.fromCharCode(65 + idx)}`;
          patientDirty = true;
        }
      });
      if (patientDirty) await patient.save();
    }

    const appointments = await Appointment.find({
      $or: [
        ...(cleanEmail ? [{ email: cleanEmail }, { bookedByEmail: cleanEmail }] : []),
        ...(cleanPhone ? [{ phone: cleanPhone }] : []),
        ...(patient && patient.patientId ? [{ patientId: patient.patientId }] : [])
      ]
    }).sort({ createdAt: -1 });

    const orders = await Order.find({
      $or: [...(cleanEmail ? [{ customerEmail: cleanEmail }] : []), ...(cleanPhone ? [{ customerPhone: cleanPhone }] : [])]
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      patient: patient
        ? {
            patientId: patient.patientId,
            name: patient.name,
            email: patient.email,
            phone: patient.phone,
            city: patient.city
          }
        : null,
      familyMembers: (patient && patient.familyMembers) || [],
      appointments: appointments.map((a) => {
        const d = a.toObject();
        d.id = d._id.toString();
        return d;
      }),
      orders
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/patient/family/add", async (req, res) => {
  try {
    const { email, name, relation, age, gender, medicalHistory } = req.body;
    if (!email || !name || !relation) return res.status(400).json({ error: "Email, name and relationship are required" });

    const patient = await Patient.findOne({ email: email.toLowerCase().trim() });
    if (!patient) return res.status(404).json({ error: "Patient account not found" });

    if (!patient.patientId) {
      patient.patientId = await getNextPatientId();
      await patient.save();
    }

    const count = (patient.familyMembers || []).length;
    const memberPatientId = `${patient.patientId}-${String.fromCharCode(65 + count)}`;

    patient.familyMembers = patient.familyMembers || [];
    patient.familyMembers.push({
      patientId: memberPatientId,
      name: name.trim(),
      relation: relation.trim(),
      age: age ? Number(age) : null,
      gender: gender || "Other",
      medicalHistory: medicalHistory ? medicalHistory.trim() : ""
    });
    await patient.save();

    res.status(201).json({
      success: true,
      message: `${name} has been assigned Patient ID #${memberPatientId} and added to your family profile!`,
      familyMembers: patient.familyMembers
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/patient/family/remove", async (req, res) => {
  try {
    const { email, memberId } = req.body;
    if (!email || !memberId) return res.status(400).json({ error: "Email and memberId are required" });

    const patient = await Patient.findOne({ email: email.toLowerCase().trim() });
    if (!patient) return res.status(404).json({ error: "Patient account not found" });

    patient.familyMembers = (patient.familyMembers || []).filter((m) => m._id.toString() !== memberId);
    await patient.save();

    res.json({ success: true, message: "Family member removed successfully", familyMembers: patient.familyMembers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DOCTOR AUTH API ---
app.post("/api/auth/login", async (req, res) => {
  const { passcode } = req.body;
  let validPass = process.env.DOCTOR_PASSCODE || "doctor123";
  let validPin = process.env.DOCTOR_PIN || "1234";
  let doctorName = "Dr. Harshalata Kole";

  try {
    const settings = await DoctorSetting.findOne({ key: "clinic_settings" });
    if (settings) {
      if (settings.passcode) validPass = settings.passcode;
      if (settings.pin) validPin = settings.pin;
      if (settings.doctorName) doctorName = settings.doctorName;
    }
  } catch (e) {}

  if (passcode === validPass || passcode === validPin) {
    res.json({ success: true, token: "authenticated_session_" + Date.now(), doctor: doctorName });
  } else {
    res.status(401).json({ success: false, message: "Invalid doctor credentials" });
  }
});

// --- KCCPA CAREER & PERSONALITY ASSESSMENT API ---
app.use("/api/kccpa", kccpaRoutes);

// Serve built React frontend in standalone production if dist exists
const frontendDist = path.join(__dirname, "..", "frontend", "dist");
if (!process.env.VERCEL && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

if (require.main === module && !process.env.VERCEL) {
  ensureDbConnected()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Dr. Harsha's Clinic Backend running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("MongoDB Connection Error:", err.message);
      process.exit(1);
    });
}

module.exports = app;
