import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import { CLINIC_INFO, SERVICE_OPTIONS, TIME_SLOTS } from "../data/clinicInfo";
import CouponWidget from "../components/CouponWidget";

export default function AppointmentPage() {
  const { patient, settings, showToast, bookingPrefill, setBookingPrefill } = useApp();
  const baseFee = settings?.consultationFeeOnline || 500;

  const [bookingForId, setBookingForId] = useState("self");
  const [assignedPatientId, setAssignedPatientId] = useState(patient?.patientId || "");
  const [name, setName] = useState(patient?.name || "");
  const [phone, setPhone] = useState(patient?.phone || "");
  const [email, setEmail] = useState(patient?.email || "");
  const [age, setAge] = useState("");
  const [service, setService] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [timeSlot, setTimeSlot] = useState("11:00 AM - 11:30 AM");
  const [paymentChoice, setPaymentChoice] = useState("Pay at Clinic");
  const [concern, setConcern] = useState("");
  const [message, setMessage] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState(null);

  useEffect(() => {
    if (patient && bookingForId === "self") {
      setName((prev) => prev || patient.name || "");
      setPhone((prev) => prev || patient.phone || "");
      setEmail((prev) => prev || patient.email || "");
      setAssignedPatientId(patient.patientId || "");
    }
  }, [patient, bookingForId]);

  useEffect(() => {
    if (!bookingPrefill) return;
    if (bookingPrefill.service) setService(bookingPrefill.service);
    if (bookingPrefill.concern) setConcern(bookingPrefill.concern);
    if (bookingPrefill.message) setMessage(bookingPrefill.message);
    if (bookingPrefill.memberId) {
      setBookingForId(bookingPrefill.memberId);
      if (bookingPrefill.memberName) setName(bookingPrefill.memberName);
      if (bookingPrefill.memberAge) setAge(String(bookingPrefill.memberAge));
      if (bookingPrefill.memberPatientId) setAssignedPatientId(bookingPrefill.memberPatientId);
    }
    setBookingPrefill(null);
  }, [bookingPrefill, setBookingPrefill]);

  const handleBookingForChange = (val) => {
    setBookingForId(val);
    if (!patient) return;
    if (val === "self") {
      setName(patient.name || "");
      setAge("");
      setAssignedPatientId(patient.patientId || "");
      return;
    }
    const member = (patient.familyMembers || []).find((m) => m._id === val);
    if (member) {
      setName(member.name);
      setAge(member.age ? String(member.age) : "");
      setAssignedPatientId(member.patientId || "");
      showToast(`Selected consultation for ${member.name} (ID: #${member.patientId || "01-A"})`, "info");
    }
  };

  const finalFee = appliedCoupon ? appliedCoupon.finalAmount : baseFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !service) {
      showToast("Please fill Name, Phone, and Service", "error");
      return;
    }
    if (!/^[0-9]{10}$/.test(phone.trim())) {
      showToast("Please enter a valid 10-digit mobile number", "error");
      return;
    }

    let bookingForLabel = "Self";
    if (patient && bookingForId !== "self") {
      const m = (patient.familyMembers || []).find((item) => item._id === bookingForId);
      if (m) bookingForLabel = `${m.name} (${m.relation})`;
    }

    const couponCode = appliedCoupon?.code || "";
    const originalAmount = appliedCoupon ? appliedCoupon.originalAmount : baseFee;
    const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    const payableAmount = appliedCoupon ? appliedCoupon.finalAmount : baseFee;

    setSubmitting(true);
    try {
      if (paymentChoice.includes("Razorpay")) {
        const orderData = await api.createPaymentOrder({
          amount: baseFee,
          title: `Consultation: ${service}`,
          type: "appointment",
          customerName: name.trim(),
          customerPhone: phone.trim(),
          couponCode
        });

        const verifiedFee = orderData.finalAmount ?? payableAmount;
        const verifiedDisc = orderData.discountAmount || discountAmount;
        const verifiedOrig = orderData.originalAmount || originalAmount;
        const verifiedCode = orderData.couponCode || couponCode;

        const savePaidAppointment = async (rzpRes) => {
          const created = await api.createAppointment({
            patientId: assignedPatientId,
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim(),
            age: age ? Number(age) : null,
            service,
            bookingFor: bookingForLabel,
            bookedByName: patient?.name || "",
            bookedByEmail: patient?.email || "",
            date,
            timeSlot,
            paymentStatus: "Paid (Razorpay)",
            paymentAmount: verifiedFee,
            originalAmount: verifiedOrig,
            discountAmount: verifiedDisc,
            couponCode: verifiedCode,
            paymentId: rzpRes.razorpay_payment_id,
            concern: concern.trim() || "General Wellness Inquiry",
            message: message.trim()
          });
          setSuccessModal({
            name: created.name,
            phone: created.phone,
            service: created.service,
            date: created.date,
            timeSlot: created.timeSlot,
            paymentStatus: verifiedFee === 0 ? "Free (100% Coupon)" : "Paid (Razorpay)",
            paymentId: rzpRes.razorpay_payment_id,
            couponCode: verifiedCode,
            discountAmount: verifiedDisc,
            finalFee: verifiedFee
          });
          setAppliedCoupon(null);
          setConcern("");
          setMessage("");
        };

        if (orderData.isFree && verifiedFee === 0) {
          await savePaidAppointment({ razorpay_payment_id: `coupon_100_${Date.now()}` });
          return;
        }

        if (window.Razorpay && !orderData.isSimulation) {
          const rzp = new window.Razorpay({
            key: orderData.key,
            amount: orderData.amount,
            currency: "INR",
            name: CLINIC_INFO.clinicShortName,
            description: `Consultation Fee (${service})`,
            image: CLINIC_INFO.logoUrl,
            order_id: orderData.orderId,
            prefill: { name, contact: phone, email },
            theme: { color: "#0080b8" },
            handler: savePaidAppointment
          });
          rzp.open();
        } else {
          const ok = window.confirm(
            `Razorpay Consultation Fee (Simulation Mode)\nAmount: ₹${verifiedFee}\n\nClick OK to confirm simulated payment.`
          );
          if (ok) {
            await savePaidAppointment({ razorpay_payment_id: `pay_sim_${Date.now()}` });
          }
        }
        return;
      }

      // Pay at Clinic booking
      const created = await api.createAppointment({
        patientId: assignedPatientId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        age: age ? Number(age) : null,
        service,
        bookingFor: bookingForLabel,
        bookedByName: patient?.name || "",
        bookedByEmail: patient?.email || "",
        date,
        timeSlot,
        paymentStatus: "Pay at Clinic",
        paymentAmount: couponCode ? payableAmount : 0,
        originalAmount: couponCode ? originalAmount : 0,
        discountAmount: couponCode ? discountAmount : 0,
        couponCode,
        concern: concern.trim() || "General Wellness Inquiry",
        message: message.trim()
      });

      setSuccessModal({
        name: created.name,
        phone: created.phone,
        service: created.service,
        date: created.date,
        timeSlot: created.timeSlot,
        paymentStatus: couponCode && payableAmount === 0 ? "Free (100% Coupon)" : "Pay at Clinic",
        couponCode,
        discountAmount,
        finalFee: payableAmount
      });
      setAppliedCoupon(null);
      setConcern("");
      setMessage("");
    } catch (err) {
      showToast(err.message || "Failed to book appointment", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-section">
      <h2 className="section-title">
        Book Your <span className="highlight-key-out">Appointment</span>
      </h2>
      <p className="section-subtitle">
        Schedule Homoeopathic Treatment or Psychological Counselling with {CLINIC_INFO.doctorName} ({CLINIC_INFO.qualifications})
      </p>

      <div className="form-card">
        {!patient ? (
          <div
            style={{
              background: "var(--primary-light)",
              border: "1px solid var(--border)",
              borderRadius: 12,
              padding: "12px 16px",
              marginBottom: 20,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10
            }}
          >
            <div style={{ fontSize: "0.92rem" }}>
              <i className="fa-solid fa-hospital-user" style={{ color: "var(--primary)", marginRight: 6 }} />
              <strong>Already registered?</strong> Sign in to auto-fill your details or book for family members.
            </div>
            <Link to="/patient-portal" className="portal-btn portal-btn-primary" style={{ padding: "7px 14px", fontSize: "0.85rem" }}>
              Patient Sign In
            </Link>
          </div>
        ) : (
          <div
            style={{
              background: "var(--secondary-light)",
              border: "1.5px solid var(--secondary)",
              borderRadius: 12,
              padding: "14px 16px",
              marginBottom: 20
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
              <label style={{ fontWeight: 700, color: "var(--secondary-dark)" }}>
                <i className="fa-solid fa-users" /> Book Consultation For:
              </label>
              <Link to="/patient-portal" style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--secondary)" }}>
                Manage Family Members
              </Link>
            </div>
            <select
              value={bookingForId}
              onChange={(e) => handleBookingForChange(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border)" }}
            >
              <option value="self">
                Myself ({patient.name}) - [ID: #{patient.patientId || "01"}]
              </option>
              {(patient.familyMembers || []).map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name} ({m.relation}{m.age ? `, ${m.age} yrs` : ""}) - [ID: #{m.patientId}]
                </option>
              ))}
            </select>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Patient full name" />
            </div>
            <div className="form-group">
              <label>Phone Number (10 digits) *</label>
              <input type="tel" required pattern="[0-9]{10}" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="94XXXXXXXX" />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Optional for confirmation email" />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="1" max="120" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Years" />
            </div>

            <div className="form-group">
              <label>Service Type *</label>
              <select required value={service} onChange={(e) => setService(e.target.value)}>
                <option value="">Select a service</option>
                {SERVICE_OPTIONS.map((grp) => (
                  <optgroup key={grp.group} label={grp.group}>
                    {grp.items.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Preferred Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Preferred Time Slot</label>
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Payment Preference</label>
              <select value={paymentChoice} onChange={(e) => setPaymentChoice(e.target.value)}>
                <option value="Pay at Clinic">Pay at Clinic / Cash / UPI at visit</option>
                <option value="Razorpay Online">Pay Consultation Online (Razorpay / UPI - ₹{finalFee})</option>
              </select>
            </div>

            <div className="form-group full">
              <CouponWidget
                context="appointments"
                amount={baseFee}
                appliedCoupon={appliedCoupon}
                onApply={setAppliedCoupon}
                onRemove={() => setAppliedCoupon(null)}
              />
            </div>

            <div className="form-group full">
              <label>Health or Wellness Concern</label>
              <input
                type="text"
                value={concern}
                onChange={(e) => setConcern(e.target.value)}
                placeholder="e.g., Allergies, Hormonal balance, Sleep issues, Stress, Career Guidance"
              />
            </div>

            <div className="form-group full">
              <label>Additional Information</label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us more about your symptoms or questions..."
              />
            </div>
          </div>

          <button type="submit" className="cta-btn" style={{ width: "100%", marginTop: 22 }} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Appointment Request"}
          </button>
          <p style={{ textAlign: "center", fontSize: "0.86rem", color: "var(--light)", marginTop: 10 }}>
            We'll confirm your slot via WhatsApp ({CLINIC_INFO.whatsappDisplay}) / Phone ({CLINIC_INFO.phoneDisplay}).
          </p>
        </form>
      </div>

      {/* Confirmation Modal */}
      {successModal && (
        <div className="portal-modal-backdrop">
          <div className="portal-modal" style={{ maxWidth: 480, textAlign: "center" }}>
            <div className="portal-modal-body" style={{ padding: "34px 24px" }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: "var(--accent-light)",
                  color: "var(--accent-dark)",
                  fontSize: "2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 14px"
                }}
              >
                <i className="fa-solid fa-calendar-check" />
              </div>
              <h3 style={{ marginBottom: 8 }}>Appointment Confirmed!</h3>
              <p style={{ color: "var(--light)", marginBottom: 14 }}>
                Thank you, <strong>{successModal.name}</strong>. Your consultation is registered.
              </p>
              <div style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 12, marginBottom: 18, fontSize: "0.9rem" }}>
                <div><strong>Date:</strong> {successModal.date} | <strong>Slot:</strong> {successModal.timeSlot}</div>
                <div style={{ color: "var(--primary)", fontWeight: 700, marginTop: 4 }}>
                  Payment: {successModal.paymentStatus}
                </div>
                {successModal.couponCode && (
                  <div style={{ color: "var(--accent-dark)", fontWeight: 700, marginTop: 4 }}>
                    Coupon {successModal.couponCode} (Saved ₹{successModal.discountAmount} • Payable ₹{successModal.finalFee})
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <a
                  href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                    `Hello ${CLINIC_INFO.doctorName},\n\nI booked an appointment:\n*Patient:* ${successModal.name}\n*Phone:* ${successModal.phone}\n*Service:* ${successModal.service}\n*Date:* ${successModal.date}\n*Slot:* ${successModal.timeSlot}\n*Payment:* ${successModal.paymentStatus}\n\nPlease confirm my slot.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="portal-btn portal-btn-wa"
                >
                  <i className="fa-brands fa-whatsapp" /> Send Details on WhatsApp
                </a>
                <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setSuccessModal(null)}>
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
