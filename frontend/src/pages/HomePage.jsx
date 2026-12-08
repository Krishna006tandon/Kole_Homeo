import React from "react";
import { Link } from "react-router-dom";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-grid">
          <div>
            <div className="hero-pill">
              <i className="fa-solid fa-leaf" /> {CLINIC_INFO.marathiTitle} • Akola
            </div>
            <h1 className="hero-title">
              Mind &amp; Body Wellness Through{" "}
              <span className="highlight-key">Integrated Care</span>
            </h1>
            <p className="hero-subtitle">
              Professional <span className="highlight-key">Homoeopathic Treatment</span> &amp;{" "}
              <span className="highlight-key">Psychological Counselling</span> for complete{" "}
              <span className="highlight-key">Holistic Well-Being</span> in Akola &amp; online consultations.
            </p>

            <div className="hero-features-grid">
              <div className="hero-feature-pill">
                <i className="fa-solid fa-award" /> 18+ Years Academic &amp; Clinical Experience
              </div>
              <div className="hero-feature-pill">
                <i className="fa-solid fa-certificate" /> AYUSH Registered Physician
              </div>
              <div className="hero-feature-pill">
                <i className="fa-solid fa-seedling" /> Natural Homoeopathic Remedies
              </div>
              <div className="hero-feature-pill">
                <i className="fa-solid fa-brain" /> MA (Psychology) Counselling
              </div>
            </div>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
              <Link to="/appointment" className="cta-btn">
                <i className="fa-solid fa-calendar-check" /> Book Appointment
              </Link>
              <Link to="/contact" className="cta-btn secondary">
                <i className="fa-solid fa-location-dot" /> Visit Us in Akola
              </Link>
              <Link
                to="/store"
                className="cta-btn"
                style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-dark))" }}
              >
                <i className="fa-solid fa-pills" /> Wellness Store
              </Link>
            </div>
          </div>

          <div className="hero-card">
            <img src={CLINIC_INFO.logoUrl} alt="Dr. Harsha's Clinic Logo" className="hero-card-logo" />
            <h3>DR. HARSHA'S</h3>
            <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--primary)", marginBottom: 4 }}>
              HOMOEOPATHIC SPECIALITY CLINIC &amp; COUNSELLING CENTER
            </div>
            <div className="marathi">{CLINIC_INFO.doctorMarathiName}</div>
            <div style={{ fontWeight: 700, color: "var(--dark)", fontSize: "1.05rem" }}>
              {CLINIC_INFO.doctorName}
            </div>
            <div className="quals">{CLINIC_INFO.qualifications}</div>

            <div className="hero-card-meta">
              <div>
                <i className="fa-solid fa-chalkboard-user" style={{ color: "var(--primary)", marginRight: 6 }} />
                <strong>{CLINIC_INFO.academicRole}</strong>
              </div>
              <div>
                <i className="fa-solid fa-award" style={{ color: "var(--secondary)", marginRight: 6 }} />
                <strong>{CLINIC_INFO.associationRole}</strong>
              </div>
              <div>
                <i className="fa-solid fa-location-dot" style={{ color: "var(--crimson)", marginRight: 6 }} />
                {CLINIC_INFO.addressLine}
              </div>
              <div>
                <i className="fa-solid fa-phone" style={{ color: "var(--primary)", marginRight: 6 }} />
                Appointments / Online Consultation:{" "}
                <a href={`tel:${CLINIC_INFO.phoneRaw}`} style={{ fontWeight: 800, color: "var(--primary-dark)" }}>
                  {CLINIC_INFO.phoneDisplay}
                </a>
              </div>
              <div>
                <i className="fa-brands fa-whatsapp" style={{ color: "#25d366", marginRight: 6 }} />
                WhatsApp:{" "}
                <a
                  href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontWeight: 800, color: "var(--primary-dark)" }}
                >
                  {CLINIC_INFO.whatsappDisplay}
                </a>
              </div>
            </div>

            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${CLINIC_INFO.doctorName}, I would like to book an appointment.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-wa"
              style={{ width: "100%" }}
            >
              <i className="fa-brands fa-whatsapp" /> WhatsApp Consultation
            </a>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stats-grid">
          <div>
            <span className="stat-number">18+</span>
            <span className="stat-label">Years Academic &amp; Clinical Experience</span>
          </div>
          <div>
            <span className="stat-number">800+</span>
            <span className="stat-label">Patients Treated</span>
          </div>
          <div>
            <span className="stat-number">3</span>
            <span className="stat-label">Core Pillars: Homoeopathy, Counselling &amp; Career</span>
          </div>
          <div>
            <span className="stat-number">100%</span>
            <span className="stat-label">Holistic Mind–Body Approach</span>
          </div>
        </div>
      </div>

      {/* Mind-Body Connection */}
      <section className="page-section">
        <h2 className="section-title">
          The <span className="highlight-key-out">Mind–Body Connection</span> in Healing
        </h2>
        <p className="section-subtitle">
          Physical ailments often have emotional and psychological roots. Dr. Harshalata Kole's integrated
          approach addresses both dimensions for lasting recovery.
        </p>

        <div className="cards-grid-4">
          <div className="info-card">
            <div className="card-icon"><i className="fas fa-pills" /></div>
            <h3>Homoeopathic Treatment</h3>
            <p>Natural, gentle constitutional remedies that restore physical and mental equilibrium without side effects.</p>
          </div>
          <div className="info-card">
            <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fas fa-brain" /></div>
            <h3>Psychological Counselling</h3>
            <p>Professional M.A. Psychology support to address stress, emotions, and behavioral patterns.</p>
          </div>
          <div className="info-card">
            <div className="card-icon" style={{ color: "var(--accent-dark)" }}><i className="fas fa-heart-pulse" /></div>
            <h3>Integrated Recovery</h3>
            <p>Combined medical and emotional healing supports stronger immunity and long-term wellness.</p>
          </div>
          <div className="info-card">
            <div className="card-icon"><i className="fa-solid fa-handshake" /></div>
            <h3>Patient-Centered Care</h3>
            <p>Personalized plans uniting clinical homeopathy and compassionate listening for every age group.</p>
          </div>
        </div>
      </section>

      {/* Why Choose Clinic */}
      <section style={{ background: "#fff", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="page-section">
          <h2 className="section-title">
            Why Choose <span className="highlight-key-out">Dr. Harsha's Clinic</span>?
          </h2>
          <p className="section-subtitle">
            Integrated Homoeopathic Treatment &amp; Professional Counselling for Complete Holistic Well-Being
          </p>

          <div className="cards-grid-3">
            <div className="info-card">
              <div className="card-icon"><i className="fas fa-user-doctor" /></div>
              <h3>Qualified Dual Expertise</h3>
              <p>
                Led by {CLINIC_INFO.doctorName} ({CLINIC_INFO.qualifications}), {CLINIC_INFO.academicRole} and{" "}
                {CLINIC_INFO.associationRole}.
              </p>
            </div>
            <div className="info-card">
              <div className="card-icon" style={{ color: "var(--accent-dark)" }}><i className="fas fa-leaf" /></div>
              <h3>Safe Natural Remedies</h3>
              <p>Gentle formulations safe for infants, children, women, adults, and seniors—treating root causes.</p>
            </div>
            <div className="info-card">
              <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fas fa-comments" /></div>
              <h3>Confidential Counselling</h3>
              <p>Safe-space therapy for anxiety, adolescent shifts, parenting challenges, and career direction.</p>
            </div>
            <div className="info-card">
              <div className="card-icon"><i className="fas fa-people-roof" /></div>
              <h3>Family Healthcare Profiles</h3>
              <p>Manage appointments and health histories for your whole family under one Patient Portal account.</p>
            </div>
            <div className="info-card">
              <div className="card-icon" style={{ color: "var(--secondary)" }}><i className="fas fa-laptop-medical" /></div>
              <h3>In-Clinic &amp; Online Visits</h3>
              <p>Visit Krishnachhaya, Bhagwat Plots, Akola or connect via video/phone consultation from anywhere.</p>
            </div>
            <div className="info-card">
              <div className="card-icon" style={{ color: "var(--accent-dark)" }}><i className="fas fa-basket-shopping" /></div>
              <h3>Curated Wellness Store</h3>
              <p>Access doctor-curated drops, sleep tonics, student focus aids, and therapy journals online.</p>
            </div>
          </div>

          <div style={{ textAlign: "center", marginTop: 32, display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap" }}>
            <Link to="/appointment" className="cta-btn">Book Consultation Now</Link>
            <Link to="/store" className="cta-btn secondary">Browse Clinic Wellness Store</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
