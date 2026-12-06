import React from "react";
import { Link } from "react-router-dom";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function EventsPage() {
  return (
    <div className="page-section">
      <h2 className="section-title">
        <span className="highlight-key-out">Events</span> &amp; Community Programs
      </h2>
      <p className="section-subtitle">
        Campus Seminars, Parenting Workshops, and Holistic Health Outreach led by {CLINIC_INFO.doctorName}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginBottom: 40 }}>
        <div className="info-card" style={{ borderLeft: "5px solid var(--primary)" }}>
          <span className="portal-badge primary" style={{ marginBottom: 10 }}>
            <i className="fa-solid fa-graduation-cap" /> Campus Outreach
          </span>
          <h3>Youth Mental Health, Exam Stress Resilience &amp; Career Direction</h3>
          <p style={{ margin: "10px 0 16px" }}>
            Interactive seminars for school and college students addressing academic pressure, mind blanking,
            Box Breathing techniques, and structured career counseling.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to="/appointment" className="portal-btn portal-btn-primary">
              <i className="fa-regular fa-calendar-plus" /> Request Campus Talk
            </Link>
            <Link to="/services" className="portal-btn portal-btn-secondary">
              <i className="fa-solid fa-graduation-cap" /> Career Counselling Services
            </Link>
          </div>
        </div>

        <div className="info-card" style={{ borderLeft: "5px solid var(--secondary)" }}>
          <span className="portal-badge secondary" style={{ marginBottom: 10 }}>
            <i className="fa-solid fa-people-roof" /> Family &amp; Parenting
          </span>
          <h3>The Teen Mind &amp; Empathetic Parenting Masterclass</h3>
          <p style={{ margin: "10px 0 16px" }}>
            Guided workshops for parents and adolescents navigating teenage transitions, screen habits,
            and "Side-by-Side" active listening techniques.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to="/appointment" className="portal-btn portal-btn-plum">
              <i className="fa-regular fa-calendar-check" /> Book Parenting Session
            </Link>
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                `Hello ${CLINIC_INFO.doctorName}, I am interested in your Parenting Workshop.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-wa"
            >
              <i className="fa-brands fa-whatsapp" /> Parenting Guidance
            </a>
          </div>
        </div>

        <div className="info-card" style={{ borderLeft: "5px solid var(--accent)" }}>
          <span className="portal-badge success" style={{ marginBottom: 10 }}>
            <i className="fa-solid fa-shield-heart" /> Community Wellness
          </span>
          <h3>Mind–Body Harmony &amp; Stress Management Outreach</h3>
          <p style={{ margin: "10px 0 16px" }}>
            Community sessions demonstrating the Physiological Sigh, 5-4-3-2-1 Grounding, and holistic
            constitutional homoeopathy for stress-related lifestyle conditions.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link to="/appointment" className="portal-btn portal-btn-primary">
              <i className="fa-regular fa-calendar-check" /> Book Consultation
            </Link>
            <Link to="/store" className="portal-btn portal-btn-secondary">
              <i className="fa-solid fa-pills" /> Explore Wellness Remedies
            </Link>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "linear-gradient(135deg, var(--primary-light), var(--secondary-light))",
          border: "1px solid var(--border)",
          borderRadius: 18,
          padding: 32,
          textAlign: "center"
        }}
      >
        <h3 style={{ color: "var(--primary-dark)", marginBottom: 10 }}>
          Host a Wellness Workshop or Student Seminar at Your Institution
        </h3>
        <p style={{ color: "var(--light)", maxWidth: 760, margin: "0 auto 18px" }}>
          Invite {CLINIC_INFO.doctorName} for talks on Mental Health, Exam Stress, Parenting, and Holistic Homoeopathy
          at schools, colleges, and community centers across Akola &amp; Vidarbha.
        </p>
        <a
          href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
            `Hello ${CLINIC_INFO.doctorName}, we would like to invite you for a seminar/workshop.`
          )}`}
          target="_blank"
          rel="noreferrer"
          className="cta-btn"
        >
          <i className="fa-brands fa-whatsapp" /> Invite for Seminar / Workshop
        </a>
      </div>
    </div>
  );
}
