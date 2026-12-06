import React from "react";
import { Link } from "react-router-dom";

const HOMEOPATHY_SERVICES = [
  { icon: "fa-pills", title: "General Homoeopathic Consultation", desc: "Comprehensive case-taking for acute and chronic conditions with personalized constitutional plans." },
  { icon: "fa-disease", title: "Chronic Disease Management", desc: "Long-term holistic support for thyroid, migraine, joint pain, respiratory and digestive disorders." },
  { icon: "fa-spa", title: "Skin & Hair Care Treatment", desc: "Natural homoeopathic solutions for acne, eczema, psoriasis, allergies, and hair fall." },
  { icon: "fa-person-pregnant", title: "Women's Healthcare (CGO)", desc: "Specialized support for menstrual disorders, PCOS, fertility, antenatal care, and menopause." },
  { icon: "fa-baby", title: "Pediatric Care", desc: "Gentle, sweet-globule homoeopathic care for infants, children, and growing adolescents." },
  { icon: "fa-weight-scale", title: "Lifestyle & Obesity Care", desc: "Holistic weight and metabolic balance combining natural remedies and sustainable habit coaching." }
];

const COUNSELING_SERVICES = [
  { icon: "fa-comments", title: "Individual Emotional Well-being", desc: "Safe, confidential one-on-one sessions for stress, grief, low mood, and emotional regulation." },
  { icon: "fa-heart", title: "Relationship & Family Counselling", desc: "Constructive guidance for marital harmony, family communication, and interpersonal conflicts." },
  { icon: "fa-leaf", title: "Stress, Anxiety & Habits", desc: "Clinical strategies for overthinking, panic triggers, sleep disturbances, and habit modification." },
  { icon: "fa-brain", title: "Mindfulness & Resilience", desc: "Guided breathing, 5-4-3-2-1 grounding, and cognitive reframing for nervous system equilibrium." },
  { icon: "fa-child", title: "Parenting & Adolescent Psychology", desc: "Support for screen-time balance, teenage mood shifts, and empathetic parent-child bonding." },
  { icon: "fa-graduation-cap", title: "Career & Academic Guidance", desc: "Exam calm coaching, study planning, and career direction for students and young professionals." }
];

export default function ServicesPage() {
  return (
    <div className="page-section">
      <h2 className="section-title">
        Our <span className="highlight-key-out">Integrated Services</span>
      </h2>
      <p className="section-subtitle">
        Homoeopathic Speciality Care &amp; Professional Psychological Counselling under one roof
      </p>

      <h3 style={{ color: "var(--primary)", marginBottom: 18, fontSize: "1.45rem" }}>
        <i className="fa-solid fa-pills" /> Homoeopathic Treatment Services
      </h3>
      <div className="cards-grid-3" style={{ marginBottom: 34 }}>
        {HOMEOPATHY_SERVICES.map((s) => (
          <div className="info-card" key={s.title}>
            <div className="card-icon"><i className={`fa-solid ${s.icon}`} /></div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      <h3 style={{ color: "var(--secondary)", marginBottom: 18, fontSize: "1.45rem" }}>
        <i className="fa-solid fa-brain" /> Psychological &amp; Career Counselling Services
      </h3>
      <div className="cards-grid-3" style={{ marginBottom: 36 }}>
        {COUNSELING_SERVICES.map((s) => (
          <div className="info-card" key={s.title}>
            <div className="card-icon" style={{ color: "var(--secondary)" }}><i className={`fa-solid ${s.icon}`} /></div>
            <h3>{s.title}</h3>
            <p>{s.desc}</p>
          </div>
        ))}
      </div>

      <div style={{ textAlign: "center", display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
        <Link to="/appointment" className="cta-btn">
          <i className="fa-solid fa-calendar-check" /> Book Consultation Now
        </Link>
        <Link to="/store" className="cta-btn secondary">
          <i className="fa-solid fa-pills" /> Visit Wellness Store
        </Link>
      </div>
    </div>
  );
}
