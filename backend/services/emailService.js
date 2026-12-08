const nodemailer = require("nodemailer");

const SMTP_HOST = process.env.SMTP_HOST || "smtp.gmail.com";
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587", 10);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const CLINIC_ADMIN_EMAIL = process.env.CLINIC_ADMIN_EMAIL || process.env.SMTP_USER || "drharshakole@gmail.com";
const CLINIC_NAME = "Dr. Harsha's Homoeopathic Speciality Clinic & Counselling Center";
const DOCTOR_NAME = "Dr. Harshalata Kole";
const CLINIC_PHONE = "+91 9420838593";
const CLINIC_WA = "919405677862";
const CLINIC_WA_DISPLAY = "+91 94056 77862";
const CLINIC_ADDRESS = "Krishnachhaya, Bhagwat Plots, Akola, Maharashtra";

function getFrontendUrl() {
  if (process.env.FRONTEND_URL) {
    return process.env.FRONTEND_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:5173";
}

let transporter = null;
if (SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });
  console.log(`Email Service initialized with SMTP (${SMTP_USER})`);
} else {
  console.log("Email Service running in simulation/log mode (configure SMTP_USER & SMTP_PASS in .env for real emails).");
}

async function sendMail({ to, subject, html, text }) {
  if (!to) return { success: false, error: "Recipient email missing" };

  try {
    if (transporter) {
      const info = await transporter.sendMail({
        from: `"${CLINIC_NAME}" <${SMTP_USER}>`,
        to,
        subject,
        text: text || html.replace(/<[^>]+>/g, ""),
        html
      });
      console.log(`Email sent to ${to} | Subject: "${subject}" | MessageId: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } else {
      console.log(`\n[EMAIL SIMULATION] To: ${to} | Subject: ${subject}`);
      return { success: true, simulated: true };
    }
  } catch (err) {
    console.error(`Email sending error to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

async function sendAppointmentEmails(appointment) {
  const patientEmail = appointment.email || appointment.patientEmail;
  const patientName = appointment.patientName || appointment.name || "Patient";
  const date = appointment.date || "Scheduled Date";
  const timeSlot = appointment.timeSlot || "Clinic Working Hours";
  const type = appointment.service || appointment.appointmentType || "Holistic Consultation";
  const phone = appointment.phone || appointment.patientPhone || "N/A";
  const notes = appointment.message || appointment.concern || "General Consultation";
  const isPaid = appointment.paymentStatus === "paid" || (appointment.paymentStatus && appointment.paymentStatus.includes("Paid"));
  const paymentStatus = isPaid
    ? `Paid Online (₹${appointment.paymentAmount !== undefined ? appointment.paymentAmount : 500})`
    : "Pay at Clinic / Unpaid";
  const couponLine = appointment.couponCode ? `${appointment.couponCode} (Saved ₹${appointment.discountAmount || 0})` : "";

  const doctorSubject = `New Appointment: ${patientName} - ${date} (${timeSlot})`;
  const doctorHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 22px;">New Appointment Booking Received</h2>
        <p style="margin: 5px 0 0; opacity: 0.9;">${CLINIC_NAME}</p>
      </div>
      <div style="padding: 25px; color: #1b263b;">
        <p style="font-size: 16px;">Hello <strong>${DOCTOR_NAME}</strong>,</p>
        <p>A new patient has scheduled an appointment through the clinic portal:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #f7fafc; border-radius: 8px;">
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold; width: 35%;">Patient Name:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;">${patientName}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Phone Number:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;"><a href="tel:${phone}" style="color: #0080b8;">${phone}</a></td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Email:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;">${patientEmail || "Not provided"}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Date:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; color: #0080b8; font-weight: bold;">${date}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Time Slot:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; color: #0080b8; font-weight: bold;">${timeSlot}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Consultation Mode:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;">${type}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Payment Status:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold; color: ${isPaid ? "#70b008" : "#a54486"};">${paymentStatus}</td></tr>
          ${couponLine ? `<tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Coupon Applied:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; color: #70b008; font-weight: bold;">${couponLine}</td></tr>` : ""}
          <tr><td style="padding: 10px 15px; font-weight: bold;">Patient Concern:</td><td style="padding: 10px 15px;">${notes}</td></tr>
        </table>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${getFrontendUrl()}/doctor" style="background: #0080b8; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Open Doctor Portal</a>
        </div>
      </div>
      <div style="background: #f0f5f9; padding: 15px; text-align: center; font-size: 12px; color: #5a6b7c;">
        ${CLINIC_NAME} • Akola
      </div>
    </div>
  `;
  sendMail({ to: CLINIC_ADMIN_EMAIL, subject: doctorSubject, html: doctorHtml });

  if (patientEmail && patientEmail.includes("@")) {
    const patientSubject = `Appointment Confirmation - ${CLINIC_NAME}`;
    const patientHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 25px; text-align: center;">
          <h1 style="margin: 0; font-size: 21px;">Dr. Harsha's Homoeopathic Speciality Clinic</h1>
          <p style="margin: 6px 0 0; opacity: 0.9; font-size: 14px;">& Counselling Center • Akola</p>
        </div>
        <div style="padding: 25px; color: #1b263b; line-height: 1.6;">
          <p style="font-size: 16px;">Dear <strong>${patientName}</strong>,</p>
          <p>Thank you for choosing ${CLINIC_NAME}. We have received your appointment request with <strong>${DOCTOR_NAME}</strong> (BHMS, CGO, MA Psychology).</p>
          <div style="background: #e8f5fb; border-left: 4px solid #0080b8; padding: 15px 20px; margin: 20px 0; border-radius: 0 8px 8px 0;">
            <p style="margin: 4px 0;"><strong>Date:</strong> ${date}</p>
            <p style="margin: 4px 0;"><strong>Time Slot:</strong> ${timeSlot}</p>
            <p style="margin: 4px 0;"><strong>Consultation Type:</strong> ${type}</p>
            <p style="margin: 4px 0;"><strong>Payment Status:</strong> ${paymentStatus}</p>
            ${couponLine ? `<p style="margin: 4px 0;"><strong>Coupon Applied:</strong> ${couponLine}</p>` : ""}
          </div>
          <h3 style="color: #0080b8; margin-top: 25px; font-size: 16px;">Clinic Location & Contact:</h3>
          <p style="margin: 5px 0;"><strong>Address:</strong> ${CLINIC_ADDRESS}</p>
          <p style="margin: 5px 0;"><strong>Phone:</strong> <a href="tel:${CLINIC_PHONE}" style="color: #0080b8; font-weight: bold;">${CLINIC_PHONE}</a></p>
          <p style="margin: 5px 0;"><strong>WhatsApp:</strong> <a href="https://wa.me/${CLINIC_WA}" style="color: #25D366; font-weight: bold;">Chat with Dr. Harshalata Kole</a></p>
        </div>
        <div style="background: #f0f5f9; padding: 15px; text-align: center; font-size: 12px; color: #5a6b7c;">
          Warm regards,<br><strong>${DOCTOR_NAME}</strong> (BHMS, CGO, MA Psychology)<br>Krishnachhaya, Bhagwat Plots, Akola
        </div>
      </div>
    `;
    sendMail({ to: patientEmail, subject: patientSubject, html: patientHtml });
  }
}

async function sendAppointmentStatusUpdateEmail(appointment, statusNote) {
  const patientEmail = appointment.email || appointment.patientEmail;
  if (!patientEmail || !patientEmail.includes("@")) return;

  const patientName = appointment.patientName || appointment.name || "Patient";
  const status = appointment.status ? appointment.status.toUpperCase() : "UPDATED";
  const date = appointment.date || "Scheduled Date";
  const timeSlot = appointment.timeSlot || "Clinic Hours";

  let statusColor = "#0080b8";
  if (status === "CONFIRMED") statusColor = "#70b008";
  if (status === "CANCELLED") statusColor = "#b83227";
  if (status === "COMPLETED") statusColor = "#a54486";

  const subject = `Your Appointment Status: ${status} - Dr. Harsha's Clinic`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">Appointment Status Update</h2>
        <p style="margin: 5px 0 0; opacity: 0.9;">${CLINIC_NAME}</p>
      </div>
      <div style="padding: 25px; color: #1b263b;">
        <p>Dear <strong>${patientName}</strong>,</p>
        <p>Your appointment status with <strong>${DOCTOR_NAME}</strong> has been updated to:</p>
        <div style="text-align: center; margin: 20px 0;">
          <span style="background: ${statusColor}; color: white; font-size: 18px; font-weight: bold; padding: 8px 24px; border-radius: 20px; display: inline-block;">${status}</span>
        </div>
        <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 4px 0;"><strong>Date:</strong> ${date}</p>
          <p style="margin: 4px 0;"><strong>Time Slot:</strong> ${timeSlot}</p>
          ${appointment.doctorNotes ? `<p style="margin: 4px 0;"><strong>Doctor Notes:</strong> ${appointment.doctorNotes}</p>` : ""}
          ${statusNote ? `<p style="margin: 4px 0;"><strong>Remark:</strong> ${statusNote}</p>` : ""}
        </div>
        <p>Questions? Call us at <a href="tel:${CLINIC_PHONE}" style="color: #0080b8; font-weight: bold;">${CLINIC_PHONE}</a> or WhatsApp <a href="https://wa.me/${CLINIC_WA}" style="color: #25D366; font-weight: bold;">${CLINIC_WA_DISPLAY}</a>.</p>
      </div>
      <div style="background: #f0f5f9; padding: 15px; text-align: center; font-size: 12px; color: #5a6b7c;">
        ${CLINIC_NAME} • Akola
      </div>
    </div>
  `;
  sendMail({ to: patientEmail, subject, html });
}

async function sendProductOrderEmails(order) {
  const customerEmail = order.customerEmail || order.email;
  const customerName = order.customerName || "Customer";
  const productTitle = order.productTitle || "Homoeopathic Remedy";
  const amount = order.amount || 0;
  const phone = order.customerPhone || "N/A";
  const address = order.customerAddress || "N/A";
  const orderId = order.orderId || `ORD-${Date.now()}`;
  const paymentId = order.razorpayPaymentId || "Verified Online Payment";
  const couponLine = order.couponCode ? `${order.couponCode} (Saved ₹${order.discountAmount || 0})` : "";

  const doctorSubject = `New Product Order: ${productTitle} - ₹${amount} (${customerName})`;
  const doctorHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">New Store Order Received!</h2>
        <p style="margin: 5px 0 0; opacity: 0.9;">Dr. Harsha's Clinic Wellness Store</p>
      </div>
      <div style="padding: 25px; color: #1b263b;">
        <p>Hello <strong>${DOCTOR_NAME}</strong>,</p>
        <p>A new order has been placed and paid online:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: #f7fafc;">
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Order ID:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-family: monospace;">${orderId}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Product:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; color: #0080b8; font-weight: bold;">${productTitle}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Amount Paid:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-size: 16px; font-weight: bold; color: #70b008;">₹${amount}</td></tr>
          ${couponLine ? `<tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Coupon Applied:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; color: #70b008; font-weight: bold;">${couponLine}</td></tr>` : ""}
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Customer:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;">${customerName}</td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Phone:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;"><a href="tel:${phone}">${phone}</a></td></tr>
          <tr><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5; font-weight: bold;">Shipping Address:</td><td style="padding: 10px 15px; border-bottom: 1px solid #e5eef5;">${address}</td></tr>
          <tr><td style="padding: 10px 15px; font-weight: bold;">Payment ID:</td><td style="padding: 10px 15px; font-family: monospace; font-size: 12px;">${paymentId}</td></tr>
        </table>
      </div>
    </div>
  `;
  sendMail({ to: CLINIC_ADMIN_EMAIL, subject: doctorSubject, html: doctorHtml });

  if (customerEmail && customerEmail.includes("@")) {
    const customerSubject = `Order Confirmed: ${productTitle} - Dr. Harsha's Clinic`;
    const customerHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 25px; text-align: center;">
          <h1 style="margin: 0; font-size: 22px;">Thank You for Your Order!</h1>
          <p style="margin: 5px 0 0; opacity: 0.9;">${CLINIC_NAME}</p>
        </div>
        <div style="padding: 25px; color: #1b263b; line-height: 1.6;">
          <p>Dear <strong>${customerName}</strong>,</p>
          <p>We received your payment of <strong>₹${amount}</strong> for <strong>${productTitle}</strong>.</p>
          <div style="background: #e8f5fb; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 4px 0;"><strong>Order ID:</strong> ${orderId}</p>
            <p style="margin: 4px 0;"><strong>Product:</strong> ${productTitle}</p>
            <p style="margin: 4px 0;"><strong>Total Paid:</strong> ₹${amount}</p>
            ${couponLine ? `<p style="margin: 4px 0;"><strong>Coupon Applied:</strong> ${couponLine}</p>` : ""}
            <p style="margin: 4px 0;"><strong>Delivery Address:</strong> ${address}</p>
          </div>
          <p>For dosage guidance, contact ${DOCTOR_NAME} on WhatsApp: <a href="https://wa.me/${CLINIC_WA}" style="color: #25D366; font-weight: bold;">${CLINIC_WA_DISPLAY}</a>.</p>
        </div>
      </div>
    `;
    sendMail({ to: customerEmail, subject: customerSubject, html: customerHtml });
  }
}

async function sendPatientWelcomeEmail(patient) {
  const patientEmail = patient.email;
  if (!patientEmail || !patientEmail.includes("@")) return;

  const subject = `Welcome to Dr. Harsha's Clinic Patient Portal (ID: #${patient.patientId || "01"})`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 25px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">Welcome to Dr. Harsha's Clinic</h1>
        <p style="margin: 5px 0 0; opacity: 0.9;">Your Personal Patient Portal is Ready</p>
      </div>
      <div style="padding: 25px; color: #1b263b; line-height: 1.6;">
        <p>Dear <strong>${patient.name}</strong>,</p>
        <p>Your permanent Clinic Patient ID is <strong>#${patient.patientId || "01"}</strong>.</p>
        <p>You can track appointments, manage family member profiles, and view your remedy orders.</p>
      </div>
      <div style="background: #f0f5f9; padding: 15px; text-align: center; font-size: 12px; color: #5a6b7c;">
        ${DOCTOR_NAME} • ${CLINIC_ADDRESS} • ${CLINIC_PHONE}
      </div>
    </div>
  `;
  sendMail({ to: patientEmail, subject, html });
}

async function sendWalkInPatientAccountEmail(patient, apt, rawPassword) {
  const patientEmail = patient.email;
  if (!patientEmail || !patientEmail.includes("@") || patientEmail.endsWith("@harsha.clinic")) return;

  const subject = `Your Clinic Patient Account (ID: #${patient.patientId}) & Appointment Confirmation`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9e6f0; border-radius: 10px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0080b8, #a54486); color: white; padding: 25px; text-align: center;">
        <h1 style="margin: 0; font-size: 22px;">Dr. Harsha's Homoeopathic Speciality Clinic</h1>
        <p style="margin: 5px 0 0; opacity: 0.9;">${DOCTOR_NAME} • Akola</p>
      </div>
      <div style="padding: 25px; color: #1b263b; line-height: 1.6;">
        <p>Dear <strong>${patient.name}</strong>,</p>
        <p>Your consultation appointment has been confirmed, and your Patient Portal account is ready:</p>
        <div style="background: #e8f5fb; border-left: 4px solid #0080b8; padding: 15px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Patient ID:</strong> #${patient.patientId}</p>
          <p style="margin: 4px 0;"><strong>Login Email:</strong> ${patient.email}</p>
          <p style="margin: 4px 0;"><strong>Temporary Password:</strong> <code>${rawPassword}</code></p>
        </div>
        <p><strong>Service:</strong> ${apt.service || "General Homeopathic Consultation"} | <strong>Date:</strong> ${apt.date || "Today"} | <strong>Slot:</strong> ${apt.timeSlot || "Clinic Consultation"}</p>
      </div>
    </div>
  `;
  sendMail({ to: patientEmail, subject, html });
}

module.exports = {
  sendMail,
  sendAppointmentEmails,
  sendAppointmentStatusUpdateEmail,
  sendProductOrderEmails,
  sendPatientWelcomeEmail,
  sendWalkInPatientAccountEmail
};
