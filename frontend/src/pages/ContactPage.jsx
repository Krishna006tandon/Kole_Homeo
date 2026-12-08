import React from "react";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function ContactPage() {
  return (
    <div className="page-section">
      <h2 className="section-title">
        <span className="highlight-key-out">Contact &amp; Location</span>
      </h2>
      <p className="section-subtitle">
        Visit {CLINIC_INFO.clinicName} in Akola or connect for Online Consultations
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28 }}>
        <div className="info-card">
          <h3 style={{ color: "var(--primary)", marginBottom: 16 }}>
            <i className="fa-solid fa-location-dot" /> Clinic Details
          </h3>

          <div style={{ marginBottom: 16 }}>
            <strong>{CLINIC_INFO.clinicName}</strong>
            <div style={{ color: "var(--secondary)", fontWeight: 700 }}>{CLINIC_INFO.marathiTitle}</div>
            <p style={{ marginTop: 6 }}>
              {CLINIC_INFO.doctorName} ({CLINIC_INFO.qualifications})<br />
              {CLINIC_INFO.academicRole}<br />
              {CLINIC_INFO.associationRole}<br />
              {CLINIC_INFO.addressLine}<br />
              <span style={{ color: "var(--muted)" }}>{CLINIC_INFO.marathiAddress}</span>
            </p>
          </div>

          <div style={{ marginBottom: 16 }}>
            <strong style={{ color: "var(--primary)" }}>Appointments / Online Consultation:</strong>
            <p style={{ fontSize: "1.1rem", fontWeight: 800 }}>
              <a href={`tel:${CLINIC_INFO.phoneRaw}`} style={{ color: "var(--primary-dark)" }}>
                <i className="fa-solid fa-phone" /> {CLINIC_INFO.phoneDisplay}
              </a>
            </p>
            <p style={{ fontSize: "1.02rem", fontWeight: 800, marginTop: 4 }}>
              <a
                href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#1fb858" }}
              >
                <i className="fa-brands fa-whatsapp" /> WhatsApp: {CLINIC_INFO.whatsappDisplay}
              </a>
            </p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <strong style={{ color: "var(--secondary)" }}>Working Hours:</strong>
            <p>
              Monday – Saturday: Morning 10:00 AM – 01:00 PM | Evening 05:00 PM – 08:30 PM<br />
              <span style={{ fontSize: "0.86rem", color: "var(--light)" }}>Prior appointments &amp; online consultations available</span>
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href={CLINIC_INFO.mapQueryUrl} target="_blank" rel="noreferrer" className="portal-btn portal-btn-primary">
              <i className="fa-solid fa-map-location-dot" /> Get Directions on Maps
            </a>
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-wa"
            >
              <i className="fa-brands fa-whatsapp" /> Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="info-card" style={{ padding: 14 }}>
          <iframe
            title="Dr. Harsha's Clinic Bhagwat Plots Akola Map"
            src="https://maps.google.com/maps?q=Bhagwat%20Plots%20Akola%20Maharashtra&t=&z=15&ie=UTF8&iwloc=&output=embed"
            style={{ width: "100%", height: 390, border: 0, borderRadius: 12 }}
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
