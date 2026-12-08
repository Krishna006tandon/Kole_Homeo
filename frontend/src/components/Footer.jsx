import React from "react";
import { Link } from "react-router-dom";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function Footer() {
  return (
    <>
      <a
        href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
          `Hello ${CLINIC_INFO.doctorName} - ${CLINIC_INFO.clinicName}`
        )}`}
        target="_blank"
        rel="noreferrer"
        className="floating-whatsapp"
        title="Chat on WhatsApp"
      >
        <i className="fa-brands fa-whatsapp" />
      </a>

      <footer className="site-footer">
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginBottom: 10 }}>
            <img
              src={CLINIC_INFO.logoUrl}
              alt="Logo"
              style={{ width: 44, height: 44, borderRadius: "50%", background: "#fff", padding: 2 }}
            />
            <h3 style={{ margin: 0 }}>{CLINIC_INFO.clinicName}</h3>
          </div>
          <p style={{ color: "#d4e6f4", marginBottom: 6 }}>
            {CLINIC_INFO.marathiTitle} • Professional Homoeopathic Treatment & Psychological Counselling
          </p>
          <p style={{ fontSize: "0.92rem", color: "#b7cadb", lineHeight: 1.7 }}>
            Led by <strong>{CLINIC_INFO.doctorName}</strong> ({CLINIC_INFO.doctorMarathiName})<br />
            {CLINIC_INFO.credentialsFull}<br />
            {CLINIC_INFO.academicRole} • {CLINIC_INFO.associationRole}<br />
            {CLINIC_INFO.addressLine} • Call: {CLINIC_INFO.phoneDisplay} • WhatsApp: {CLINIC_INFO.whatsappDisplay}
          </p>

          <div className="footer-links">
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/services">Services</Link>
            <Link to="/store">Wellness Store</Link>
            <Link to="/patient-portal"><i className="fa-solid fa-hospital-user" /> Patient Portal</Link>
            <Link to="/doctor"><i className="fa-solid fa-user-doctor" /> Doctor Portal</Link>
            <Link to="/gallery">Gallery</Link>
            <Link to="/contact">Contact</Link>
          </div>

          <div className="footer-disclaimer">
            <strong>Medical & Wellness Disclaimer:</strong> This website is for informational purposes only.
            Homoeopathic treatment and psychological counseling complement professional medical advice, diagnosis,
            and care. {CLINIC_INFO.doctorName} is a qualified practitioner (BHMS, CGO, MA Psychology) and maintains
            strict confidentiality for all consultations and counseling sessions.
          </div>

          <p style={{ fontSize: "0.85rem", color: "#90a4b8", marginTop: 14 }}>
            &copy; {new Date().getFullYear()} {CLINIC_INFO.clinicName}. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
