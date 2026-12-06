import React from "react";
import { CLINIC_INFO } from "../data/clinicInfo";

export default function GalleryPage() {
  const highlights = [
    {
      title: "Clinic Identity & Signboard — Bhagwat Plots, Akola",
      desc: "Dr. Harsha's Homoeopathic Speciality Clinic & Counselling Center at Krishnachhaya, Bhagwat Plots, Akola.",
      img: CLINIC_INFO.signboardUrl
    },
    {
      title: "Holistic Mind–Body Emblem",
      desc: "Symbolizing nurturing care (blue), emotional awareness & counseling (plum), and natural homoeopathic healing (leaf green).",
      img: CLINIC_INFO.logoUrl
    }
  ];

  const programs = [
    { icon: "fa-stethoscope", title: "Constitutional Case-Taking Space", desc: "Quiet, private consultation room for detailed physical and emotional case histories." },
    { icon: "fa-comments", title: "Confidential Counselling Corner", desc: "Safe, judgment-free environment for adolescents, parents, students, and adults." },
    { icon: "fa-school", title: "School & Community Outreach", desc: "Awareness workshops on preventive homoeopathy, exam stress, and mental health." },
    { icon: "fa-pills", title: "AYUSH-Compliant Dispensary", desc: "Carefully curated homeopathic dilutions, mother tinctures, and wellness formulations." }
  ];

  return (
    <div className="page-section">
      <h2 className="section-title">
        Clinic <span className="highlight-key-out">Gallery &amp; Highlights</span>
      </h2>
      <p className="section-subtitle">
        Explore Dr. Harsha's Homoeopathic Speciality Clinic &amp; Counselling Center at {CLINIC_INFO.addressLine}
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24, marginBottom: 38 }}>
        {highlights.map((h) => (
          <div className="info-card" key={h.title} style={{ padding: 16 }}>
            <div style={{ height: 280, borderRadius: 12, overflow: "hidden", background: "var(--primary-light)", marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <img src={h.img} alt={h.title} style={{ width: "100%", height: "100%", objectFit: h.img.includes("logo") ? "contain" : "cover", padding: h.img.includes("logo") ? 18 : 0 }} />
            </div>
            <h3>{h.title}</h3>
            <p>{h.desc}</p>
          </div>
        ))}
      </div>

      <div className="cards-grid-4">
        {programs.map((p) => (
          <div className="info-card" key={p.title}>
            <div className="card-icon"><i className={`fa-solid ${p.icon}`} /></div>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
