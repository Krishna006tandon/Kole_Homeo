import React from "react";

const TESTIMONIALS = [
  {
    name: "Anjali M.",
    type: "Working Professional, Akola",
    text: "I struggled with recurring skin allergies for years. Dr. Harshalata Kole's constitutional homoeopathic care healed my skin gently without harsh steroids."
  },
  {
    name: "Rajesh K.",
    type: "Educator, Bhagwat Plots, Akola",
    text: "Combining homoeopathy with psychological counseling helped me understand how work stress was affecting my sleep and blood pressure. Truly transformative care."
  },
  {
    name: "Priya S.",
    type: "Parent, Akola",
    text: "My daughter's frequent colds and exam nervousness improved tremendously after Dr. Harsha's treatment and gentle student counseling."
  },
  {
    name: "Neha V.",
    type: "Homemaker",
    text: "Dr. Harshalata listened with such patience. Her CGO and homeopathic expertise helped regulate my hormonal imbalance naturally."
  },
  {
    name: "Vikram P.",
    type: "Senior Citizen, Akola",
    text: "Clear explanations, zero side effects, and consistent follow-up. My chronic joint discomfort is far more manageable now."
  },
  {
    name: "Amit D.",
    type: "Online Consultation Patient",
    text: "Even while traveling for work, I could continue my follow-ups online via WhatsApp and phone seamlessly."
  }
];

export default function TestimonialsPage() {
  return (
    <div className="page-section">
      <h2 className="section-title">
        <span className="highlight-key-out">Patient Experiences</span>
      </h2>
      <p className="section-subtitle">
        Stories of healing through integrated homoeopathic care and compassionate psychological counseling
      </p>

      <div className="cards-grid-3">
        {TESTIMONIALS.map((t) => (
          <div className="info-card" key={t.name} style={{ borderTop: "4px solid var(--secondary)" }}>
            <div style={{ color: "#f39c12", fontSize: "1.1rem", marginBottom: 10 }}>★★★★★</div>
            <p style={{ fontStyle: "italic", color: "var(--dark)", marginBottom: 16 }}>"{t.text}"</p>
            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10 }}>
              <strong style={{ color: "var(--primary)" }}>{t.name}</strong>
              <div style={{ fontSize: "0.82rem", color: "var(--light)" }}>{t.type}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
