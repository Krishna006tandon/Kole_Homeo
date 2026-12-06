import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { CLINIC_INFO, SERVICE_OPTIONS, TIME_SLOTS } from "../data/clinicInfo";

export function WalkInAppointmentModal({ initialPatient, onClose, onSaved, showToast }) {
  const [patientsList, setPatientsList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [selectedDropdown, setSelectedDropdown] = useState("new");

  const [form, setForm] = useState({
    patientId: "",
    name: "",
    phone: "",
    email: "",
    age: "",
    service: "General Consultation",
    date: new Date().toISOString().split("T")[0],
    timeSlot: "11:00 AM - 11:30 AM",
    paymentStatus: "Pay at Clinic",
    concern: ""
  });

  useEffect(() => {
    api.getPatientsList().then((list) => setPatientsList(Array.isArray(list) ? list : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (initialPatient) {
      setForm((prev) => ({
        ...prev,
        patientId: initialPatient.patientId || "",
        name: initialPatient.name || "",
        phone: initialPatient.phone || "",
        email: initialPatient.email || "",
        age: initialPatient.age ? String(initialPatient.age) : ""
      }));
      if (initialPatient.patientId) setSelectedDropdown(initialPatient.patientId);
    }
  }, [initialPatient]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api.searchPatients(q).then((matches) => setSearchResults(Array.isArray(matches) ? matches : [])).catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const applySelectedPatient = (p) => {
    setForm((prev) => ({
      ...prev,
      patientId: p.patientId || "",
      name: p.name || "",
      phone: p.phone || "",
      email: p.email || "",
      age: p.age ? String(p.age) : prev.age,
      concern: p.lastConcern || prev.concern,
      service: p.lastService || prev.service
    }));
    if (p.patientId) setSelectedDropdown(p.patientId);
    setSearchResults([]);
    setSearchQuery(`${p.name} (ID: #${p.patientId})`);
    showToast(`Loaded Patient #${p.patientId} (${p.name})`, "info");
  };

  const handleDropdownChange = (val) => {
    setSelectedDropdown(val);
    if (val === "new") {
      setForm({
        patientId: "",
        name: "",
        phone: "",
        email: "",
        age: "",
        service: "General Consultation",
        date: new Date().toISOString().split("T")[0],
        timeSlot: "11:00 AM - 11:30 AM",
        paymentStatus: "Pay at Clinic",
        concern: ""
      });
      setSearchQuery("");
      return;
    }
    const found = patientsList.find((p) => p.patientId === val || p.id === val);
    if (found) applySelectedPatient(found);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const saved = await api.createAppointment({
        ...form,
        age: form.age ? Number(form.age) : null,
        isWalkIn: true,
        status: "Confirmed"
      });
      const assignedId = saved.assignedPatientId || saved.patientId || "01";
      if (saved.accountCreated) {
        showToast(`Walk-in booked (#${assignedId}) & patient portal account created!`, "success");
      } else {
        showToast(`Appointment saved for Patient #${assignedId} (${form.name})!`, "success");
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || "Failed to save appointment", "error");
    }
  };

  const registered = patientsList.filter((p) => p.category === "registered");
  const family = patientsList.filter((p) => p.category === "family");
  const past = patientsList.filter((p) => p.category === "appointment");

  return (
    <div className="portal-modal-backdrop">
      <div className="portal-modal">
        <div className="portal-modal-header">
          <h3><i className="fa-solid fa-calendar-plus" style={{ color: "var(--primary)" }} /> Add Walk-in / Phone Appointment</h3>
          <button type="button" className="portal-modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="portal-modal-body">
            <div style={{ background: "var(--primary-light)", border: "1.5px solid var(--border)", borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <label style={{ fontWeight: 700, fontSize: "0.86rem" }}>
                  <i className="fa-solid fa-users" /> Select Existing Patient / Family Member
                </label>
                <span className="portal-badge primary">
                  {form.patientId ? `Patient ID: #${form.patientId}` : "Patient ID: Auto-assign"}
                </span>
              </div>

              <select
                value={selectedDropdown}
                onChange={(e) => handleDropdownChange(e.target.value)}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid var(--primary)", marginBottom: 8 }}
              >
                <option value="new">+ Register As New Walk-in Patient (Auto-assign ID)</option>
                {registered.length > 0 && (
                  <optgroup label="Registered Patient Accounts">
                    {registered.map((p) => (
                      <option key={p.patientId} value={p.patientId}>
                        [#{p.patientId}] {p.name} - {p.phone}
                      </option>
                    ))}
                  </optgroup>
                )}
                {family.length > 0 && (
                  <optgroup label="Family Members">
                    {family.map((p) => (
                      <option key={p.patientId} value={p.patientId}>
                        [#{p.patientId}] {p.name} ({p.type}) - {p.phone}
                      </option>
                    ))}
                  </optgroup>
                )}
                {past.length > 0 && (
                  <optgroup label="Past Clinic Patients">
                    {past.map((p) => (
                      <option key={p.patientId} value={p.patientId}>
                        [#{p.patientId}] {p.name} - {p.phone}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>

              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Name, Phone, or 2-digit ID (e.g. 01)..."
                style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border)" }}
              />

              {searchResults.length > 0 && (
                <div style={{ marginTop: 8, maxHeight: 150, overflowY: "auto", background: "#fff", borderRadius: 8, border: "1px solid var(--border)" }}>
                  {searchResults.map((p) => (
                    <div
                      key={p.patientId + p.name}
                      onClick={() => applySelectedPatient(p)}
                      style={{ padding: "8px 12px", borderBottom: "1px solid #f0f4f8", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}
                    >
                      <div>
                        <span className="portal-badge primary" style={{ marginRight: 6 }}>#{p.patientId}</span>
                        <strong>{p.name}</strong> <small>({p.phone})</small>
                      </div>
                      <span style={{ fontSize: "0.78rem", color: "var(--primary)", fontWeight: 700 }}>Select</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Patient Full Name *</label>
                <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ramesh Kulkarni" />
              </div>
              <div className="portal-form-group">
                <label>Phone Number (10 digits) *</label>
                <input type="tel" required pattern="[0-9]{10}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="94XXXXXXXX" />
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Service Type *</label>
                <select required value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
                  {SERVICE_OPTIONS.flatMap((g) => g.items).map((item) => (
                    <option key={item.value} value={item.value}>{item.label}</option>
                  ))}
                </select>
              </div>
              <div className="portal-form-group">
                <label>Appointment Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Preferred Time Slot</label>
                <select value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}>
                  {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="portal-form-group">
                <label>Payment Status</label>
                <select value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                  <option value="Unpaid">Unpaid</option>
                  <option value="Pay at Clinic">Pay at Clinic</option>
                  <option value="Paid (Razorpay)">Paid (Razorpay / Online)</option>
                </select>
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Patient Age</label>
                <input type="number" min="1" max="110" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              </div>
              <div className="portal-form-group">
                <label>Email Address (Optional)</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="patient@example.com" />
              </div>
            </div>

            <div className="portal-form-group">
              <label>Primary Concern / Symptoms</label>
              <input type="text" value={form.concern} onChange={(e) => setForm({ ...form, concern: e.target.value })} placeholder="e.g. Anxiety, Migraine, Allergies" />
            </div>
          </div>

          <div className="portal-modal-footer">
            <button type="button" className="portal-btn portal-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="portal-btn portal-btn-primary">Save Appointment</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddProductModal({ onClose, onSaved, showToast }) {
  const [form, setForm] = useState({
    title: "",
    category: "Stress & Anxiety",
    price: "",
    originalPrice: "",
    badge: "",
    image: CLINIC_INFO.logoUrl,
    description: "",
    usage: ""
  });
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, image: res.url }));
      showToast("Image uploaded to server!", "success");
    } catch (err) {
      showToast(err.message || "Image upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.addProduct({
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        badge: form.badge || "New Launch",
        usage: form.usage || `Take as advised by ${CLINIC_INFO.doctorName}.`,
        stockStatus: "in_stock"
      });
      showToast("Product added to store!", "success");
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || "Failed to add product", "error");
    }
  };

  return (
    <div className="portal-modal-backdrop">
      <div className="portal-modal">
        <div className="portal-modal-header">
          <h3><i className="fa-solid fa-cart-plus" style={{ color: "var(--primary)" }} /> Add Product for Sale</h3>
          <button type="button" className="portal-modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="portal-modal-body">
            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Product Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Sleep Harmony Drops" />
              </div>
              <div className="portal-form-group">
                <label>Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="Stress & Anxiety">Stress & Anxiety</option>
                  <option value="Sleep & Mind">Sleep & Mind</option>
                  <option value="Students & Focus">Students & Focus</option>
                  <option value="Teens & Adolescents">Teens & Adolescents</option>
                  <option value="Therapy Tools">Therapy Tools</option>
                  <option value="General Homeopathy">General Homeopathy</option>
                </select>
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Selling Price (₹) *</label>
                <input type="number" required min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="portal-form-group">
                <label>Original MRP (₹)</label>
                <input type="number" min="1" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-group">
              <label>Upload Product Image</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
              {uploading && <small style={{ color: "var(--primary)" }}>Uploading image...</small>}
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Special Badge</label>
                <input type="text" value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="e.g. Doctor's Choice" />
              </div>
              <div className="portal-form-group">
                <label>Image URL / Path</label>
                <input type="text" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-group">
              <label>Description *</label>
              <textarea rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="portal-form-group">
              <label>Recommended Usage</label>
              <input type="text" value={form.usage} onChange={(e) => setForm({ ...form, usage: e.target.value })} placeholder="e.g. 15 drops in warm water twice daily" />
            </div>
          </div>

          <div className="portal-modal-footer">
            <button type="button" className="portal-btn portal-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="portal-btn portal-btn-primary">Add to Store</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddCouponModal({ onClose, onSaved, showToast }) {
  const [form, setForm] = useState({
    code: "",
    applicableTo: "all",
    discountType: "percentage",
    discountValue: 10,
    maxDiscount: "",
    minOrderAmount: 0,
    usageLimit: "",
    expiresAt: "",
    description: "",
    isPublic: true
  });

  const generateRandom = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "HK";
    for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    setForm((prev) => ({ ...prev, code }));
  };

  const applyPreset = (code, discountType, discountValue, maxDiscount, minOrderAmount, applicableTo, description) => {
    setForm((prev) => ({ ...prev, code, discountType, discountValue, maxDiscount, minOrderAmount, applicableTo, description }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createCoupon({
        ...form,
        discountValue: Number(form.discountValue),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        minOrderAmount: Number(form.minOrderAmount || 0),
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        expiresAt: form.expiresAt || null
      });
      showToast(`Coupon ${form.code.toUpperCase()} created!`, "success");
      onSaved();
      onClose();
    } catch (err) {
      showToast(err.message || "Failed to create coupon", "error");
    }
  };

  return (
    <div className="portal-modal-backdrop">
      <div className="portal-modal" style={{ maxWidth: 580 }}>
        <div className="portal-modal-header">
          <h3><i className="fa-solid fa-tags" style={{ color: "var(--primary)" }} /> Create Promo Coupon</h3>
          <button type="button" className="portal-modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="portal-modal-body">
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
              <button type="button" className="coupon-chip" onClick={() => applyPreset("WELCOME10", "percentage", 10, 150, 0, "all", "10% off first visit or order")}>
                WELCOME10 (10% Off)
              </button>
              <button type="button" className="coupon-chip" onClick={() => applyPreset("CARE100", "flat", 100, "", 400, "appointments", "Flat ₹100 off consultation")}>
                CARE100 (₹100 Off Visit)
              </button>
              <button type="button" className="coupon-chip" onClick={() => applyPreset("WELLNESS15", "percentage", 15, 200, 300, "products", "15% off store remedies")}>
                WELLNESS15 (15% Off Store)
              </button>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Coupon Code *</label>
                <div style={{ display: "flex", gap: 6 }}>
                  <input type="text" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" />
                  <button type="button" className="portal-btn portal-btn-secondary" onClick={generateRandom}>Random</button>
                </div>
              </div>
              <div className="portal-form-group">
                <label>Applicable To *</label>
                <select value={form.applicableTo} onChange={(e) => setForm({ ...form, applicableTo: e.target.value })}>
                  <option value="all">All (Store &amp; Consultations)</option>
                  <option value="products">Store Products Only</option>
                  <option value="appointments">Consultations Only</option>
                </select>
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Discount Type *</label>
                <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>
              <div className="portal-form-group">
                <label>{form.discountType === "flat" ? "Flat Amount (₹) *" : "Percentage (%) *"}</label>
                <input type="number" required min="1" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-row">
              {form.discountType === "percentage" && (
                <div className="portal-form-group">
                  <label>Max Discount Cap (₹)</label>
                  <input type="number" min="1" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} />
                </div>
              )}
              <div className="portal-form-group">
                <label>Min Order Amount (₹)</label>
                <input type="number" min="0" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-row">
              <div className="portal-form-group">
                <label>Usage Limit (Optional)</label>
                <input type="number" min="1" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
              </div>
              <div className="portal-form-group">
                <label>Expiry Date (Optional)</label>
                <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
              </div>
            </div>

            <div className="portal-form-group">
              <label>Offer Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={form.isPublic} onChange={(e) => setForm({ ...form, isPublic: e.target.checked })} />
              Show as clickable offer chip in checkout &amp; appointment form
            </label>
          </div>

          <div className="portal-modal-footer">
            <button type="button" className="portal-btn portal-btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="portal-btn portal-btn-primary">Create &amp; Activate Coupon</button>
          </div>
        </form>
      </div>
    </div>
  );
}
