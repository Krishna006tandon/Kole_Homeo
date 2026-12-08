import React, { useState } from "react";
import { CLINIC_INFO } from "../data/clinicInfo";

const FAQS = [
  {
    q: "Is homoeopathy safe for children and elderly?",
    a: "Yes. Homoeopathy uses gentle, natural remedies without harsh chemicals, making it safe for infants, children, pregnant women, and elderly patients when prescribed by a qualified physician."
  },
  {
    q: "How long does homoeopathic treatment typically take?",
    a: "Acute conditions often improve within days to weeks, while chronic conditions may require consistent constitutional treatment over 3–6 months depending on severity."
  },
  {
    q: "Do you offer online consultations?",
    a: `Yes! Both homoeopathic consultations and psychological counseling are available via phone/video. Call ${CLINIC_INFO.phoneDisplay} or WhatsApp ${CLINIC_INFO.whatsappDisplay}, or book directly on the website.`
  },
  {
    q: "Can homoeopathy be combined with other medications?",
    a: `In most cases yes, though we advise sharing your current prescriptions with ${CLINIC_INFO.doctorName} so she can coordinate safely.`
  },
  {
    q: "Do I need a prior appointment to visit the clinic in Akola?",
    a: "Walk-ins are welcome at Krishnachhaya, Bhagwat Plots, Akola, though booking online or via WhatsApp avoids wait time."
  },
  {
    q: "What are the consultation charges?",
    a: "Homoeopathy Consultation starts at ₹200 (medicines charged separately). General / Online Counselling sessions are ₹500 per session."
  },
  {
    q: "How do homoeopathy and psychological counseling work together?",
    a: "Physical ailments often have emotional triggers. Homoeopathic remedies address root physical susceptibility while MA Psychology counseling helps resolve stress, anxiety, and behavioral patterns."
  }
];

export default function FaqsPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="page-section" style={{ maxWidth: 880 }}>
      <h2 className="section-title">
        Frequently Asked <span className="highlight-key-out">Questions</span>
      </h2>
      <p className="section-subtitle">
        Answers to common questions about homoeopathy, counseling, and appointments
      </p>

      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div className="faq-item" key={item.q}>
            <button
              type="button"
              className="faq-question"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span>{item.q}</span>
              <i className={`fa-solid ${isOpen ? "fa-chevron-up" : "fa-chevron-down"}`} style={{ color: "var(--primary)" }} />
            </button>
            {isOpen && (
              <div className="faq-answer">
                <p>{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
