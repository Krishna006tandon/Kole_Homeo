import React from "react";
import { Link } from "react-router-dom";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function AboutPage() {
  return (
    <div className="page-section">
      <h2 className="section-title">
        Meet <span className="highlight-key-out">{CLINIC_INFO.doctorName}</span>
      </h2>
      <p className="section-subtitle">
        {CLINIC_INFO.doctorMarathiName} • {CLINIC_INFO.credentialsFull}
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 32,
          alignItems: "center",
          background: "#fff",
          border: "1px solid var(--border)",
          borderRadius: 20,
          padding: 32,
          boxShadow: "var(--shadow-md)",
          marginBottom: 42
        }}
      >
        <div style={{ textAlign: "center" }}>
          <img
            src={CLINIC_INFO.signboardUrl}
            alt="Dr. Harsha's Clinic Signboard"
            style={{
              width: "100%",
              maxWidth: 420,
              borderRadius: 16,
              border: "4px solid var(--primary-light)",
              boxShadow: "var(--shadow-lg)"
            }}
          />
          <p style={{ fontSize: "0.85rem", color: "var(--light)", marginTop: 10 }}>
            {CLINIC_INFO.clinicName} • {CLINIC_INFO.addressLine}
          </p>
        </div>

        <div>
          <span className="portal-badge primary" style={{ marginBottom: 10 }}>
            BHMS | CGO | MA (Psychology)
          </span>
          <h3 style={{ fontSize: "1.6rem", color: "var(--dark)", marginBottom: 10 }}>
            {CLINIC_INFO.doctorName} ({CLINIC_INFO.doctorMarathiName})
          </h3>
          <div
            style={{
              background: "var(--primary-light)",
              borderLeft: "4px solid var(--primary)",
              borderRadius: 10,
              padding: "12px 14px",
              marginBottom: 16,
              display: "flex",
              flexDirection: "column",
              gap: 6,
              fontSize: "0.92rem",
              color: "var(--dark)"
            }}
          >
            <div>
              <i className="fa-solid fa-chalkboard-user" style={{ color: "var(--primary)", marginRight: 8 }} />
              <strong>{CLINIC_INFO.academicRole}</strong>
            </div>
            <div>
              <i className="fa-solid fa-award" style={{ color: "var(--secondary)", marginRight: 8 }} />
              <strong>{CLINIC_INFO.associationRole}</strong>
            </div>
          </div>
          <p style={{ color: "var(--light)", marginBottom: 14, lineHeight: 1.75 }}>
            {CLINIC_INFO.doctorName} is a dedicated homoeopathic physician, academician, and psychological counselor
            practicing at <strong>{CLINIC_INFO.addressLine}</strong>. She serves as an{" "}
            <strong>{CLINIC_INFO.academicRole}</strong> and is the{" "}
            <strong>{CLINIC_INFO.associationRole}</strong>. Holding BHMS, CGO (Certificate in Gynaecology &amp;
            Obstetrics), and an M.A. in Psychology, she integrates classical constitutional homoeopathy with
            evidence-based emotional and behavioral counseling.
          </p>
          <p style={{ color: "var(--light)", marginBottom: 18, lineHeight: 1.75 }}>
            Recognizing that chronic physical symptoms are frequently intertwined with emotional strain,
            family stressors, or lifestyle rhythms, her holistic care plans address both mind and body together
            for patients in Akola and across India via online consultations.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 22 }}>
            <div style={{ background: "var(--primary-light)", padding: 14, borderRadius: 12, textAlign: "center" }}>
              <strong style={{ fontSize: "1.4rem", color: "var(--primary)", display: "block" }}>18+</strong>
              <span style={{ fontSize: "0.78rem", fontWeight: 700 }}>Years Experience</span>
            </div>
            <div style={{ background: "var(--secondary-light)", padding: 14, borderRadius: 12, textAlign: "center" }}>
              <strong style={{ fontSize: "1.4rem", color: "var(--secondary)", display: "block" }}>800+</strong>
              <span style={{ fontSize: "0.78rem", fontWeight: 700 }}>Patients Treated</span>
            </div>
            <div style={{ background: "var(--accent-light)", padding: 14, borderRadius: 12, textAlign: "center" }}>
              <strong style={{ fontSize: "1.4rem", color: "var(--accent-dark)", display: "block" }}>100%</strong>
              <span style={{ fontSize: "0.78rem", fontWeight: 700 }}>Holistic Focus</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link to="/appointment" className="portal-btn portal-btn-primary">
              <i className="fa-solid fa-calendar-check" /> Book Consultation
            </Link>
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-wa"
            >
              <i className="fa-brands fa-whatsapp" /> WhatsApp {CLINIC_INFO.whatsappDisplay}
            </a>
          </div>
        </div>
      </div>

      <h3 className="section-title" style={{ fontSize: "1.75rem" }}>
        Core <span className="highlight-key-out">Specializations</span> &amp; Focus Areas
      </h3>
      <div className="cards-grid-3" style={{ marginTop: 24 }}>
        <div className="info-card">
          <div className="card-icon"><i className="fa-solid fa-baby" /></div>
          <h3>Pediatric &amp; Child Wellness</h3>
          <p>Gentle remedies for childhood immunity, allergies, and counseling for academic stress &amp; behavior.</p>
        </div>
        <div className="info-card">
          <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fa-solid fa-venus" /></div>
          <h3>Women's Holistic Health (CGO)</h3>
          <p>Specialized care for hormonal balance, PCOS, menstrual wellness, pregnancy &amp; menopause support.</p>
        </div>
        <div className="info-card">
          <div className="card-icon"><i className="fa-solid fa-brain" /></div>
          <h3>Mental &amp; Emotional Wellness</h3>
          <p>Integrated treatment for stress, anxiety, sleep issues, and emotional balance via MA Psychology care.</p>
        </div>
        <div className="info-card">
          <div className="card-icon" style={{ color: "var(--accent-dark)" }}><i className="fa-solid fa-scale-balanced" /></div>
          <h3>Lifestyle &amp; Chronic Conditions</h3>
          <p>Constitutional homoeopathic management for migraine, thyroid, arthritis, skin, and metabolic health.</p>
        </div>
        <div className="info-card">
          <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fa-solid fa-graduation-cap" /></div>
          <h3>Student &amp; Career Counselling</h3>
          <p>Exam anxiety resilience, focus coaching, and stream/career clarity for school and college youth.</p>
        </div>
        <div className="info-card">
          <div className="card-icon"><i className="fa-solid fa-shield-heart" /></div>
          <h3>Skin, Hair &amp; Allergies</h3>
          <p>Safe, long-term relief for eczema, psoriasis, hair fall, sinusitis, and respiratory allergies.</p>
        </div>
      </div>
    </div>
  );
}
