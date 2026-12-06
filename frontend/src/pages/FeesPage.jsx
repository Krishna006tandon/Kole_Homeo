import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function FeesPage() {
  const { settings } = useApp();
  const onlineFee = settings?.consultationFeeOnline || 500;

  return (
    <div className="page-section">
      <h2 className="section-title">
        <span className="highlight-key-out">Consultation Fees</span> &amp; Information
      </h2>
      <p className="section-subtitle">
        Transparent pricing for homoeopathic treatment and professional psychological counseling
      </p>

      <div className="cards-grid-3" style={{ marginBottom: 34 }}>
        <div className="info-card" style={{ borderTop: "5px solid var(--primary)" }}>
          <div className="card-icon"><i className="fa-solid fa-pills" /></div>
          <h3>Homoeopathy Consultation</h3>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--primary)", margin: "6px 0" }}>₹200</div>
          <p style={{ marginBottom: 12 }}>Base clinic consultation fee</p>
          <ul style={{ paddingLeft: 18, color: "var(--dark)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: 18 }}>
            <li>Complete constitutional case history</li>
            <li>Thorough health assessment</li>
            <li>Personalized diagnosis &amp; remedy plan</li>
            <li>Medicines charged separately</li>
          </ul>
          <Link to="/appointment" className="portal-btn portal-btn-primary" style={{ width: "100%" }}>
            Book Homoeopathy Visit
          </Link>
        </div>

        <div className="info-card" style={{ borderTop: "5px solid var(--secondary)" }}>
          <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fa-solid fa-brain" /></div>
          <h3>General Counselling / Online</h3>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--secondary)", margin: "6px 0" }}>₹{onlineFee}</div>
          <p style={{ marginBottom: 12 }}>Per session (45–60 minutes)</p>
          <ul style={{ paddingLeft: 18, color: "var(--dark)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: 18 }}>
            <li>Emotional wellness &amp; stress support</li>
            <li>Anxiety &amp; behavioral guidance</li>
            <li>Online video / phone options</li>
            <li>Promo coupons applicable online</li>
          </ul>
          <Link to="/appointment" className="portal-btn portal-btn-plum" style={{ width: "100%" }}>
            Book Counselling Session
          </Link>
        </div>

        <div className="info-card" style={{ borderTop: "5px solid var(--accent)" }}>
          <span className="portal-badge success" style={{ float: "right" }}>Specialized</span>
          <div className="card-icon" style={{ color: "var(--accent-dark)" }}><i className="fa-solid fa-graduation-cap" /></div>
          <h3>Career Counselling</h3>
          <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--accent-dark)", margin: "6px 0" }}>Variable Fees</div>
          <p style={{ marginBottom: 12 }}>Based on assessment &amp; session length</p>
          <ul style={{ paddingLeft: 18, color: "var(--dark)", fontSize: "0.9rem", lineHeight: 1.8, marginBottom: 18 }}>
            <li>Aptitude &amp; career assessment</li>
            <li>Academic stream guidance</li>
            <li>Career planning roadmap</li>
            <li>Student stress &amp; focus support</li>
          </ul>
          <Link
            to="/appointment"
            className="portal-btn"
            style={{ width: "100%", background: "var(--accent)", color: "#fff" }}
          >
            Consult for Career Plan
          </Link>
        </div>
      </div>

      <div
        style={{
          background: "#fff",
          border: "1px solid var(--border)",
          borderRadius: 16,
          padding: 26,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 18
        }}
      >
        <div>
          <strong style={{ color: "var(--primary)" }}>Follow-up Sessions:</strong>
          <p style={{ color: "var(--light)", fontSize: "0.92rem" }}>Regular follow-ups monitor progress and adjust remedies.</p>
        </div>
        <div>
          <strong style={{ color: "var(--secondary)" }}>Online Consultations:</strong>
          <p style={{ color: "var(--light)", fontSize: "0.92rem" }}>Available via WhatsApp Video / Phone across India.</p>
        </div>
        <div>
          <strong style={{ color: "var(--accent-dark)" }}>Payment Modes:</strong>
          <p style={{ color: "var(--light)", fontSize: "0.92rem" }}>Cash at clinic, UPI, Cards &amp; Razorpay Online accepted.</p>
        </div>
      </div>
    </div>
  );
}
