import React, { useState } from "react";
import { api } from "../services/api";

const EDITION_LABELS = {
  junior: "KCCPA Junior (8–11 Yrs)",
  explorer: "KCCPA Explorer (12–14 Yrs)",
  career: "KCCPA Career (15–17 Yrs)",
  professional: "KCCPA Professional (18–25 Yrs)",
  advanced: "KCCPA Advanced (26+ Yrs)"
};

const BIG_FIVE_LABELS = {
  openness: "Openness to Experience",
  conscientiousness: "Conscientiousness",
  extraversion: "Extraversion",
  agreeableness: "Agreeableness",
  emotional_stability: "Emotional Stability"
};

export default function KccpaReportModal({ submission, onClose, isDoctor = false, onSavedNotes, showToast }) {
  const [reportTab, setReportTab] = useState(isDoctor ? "counsellor" : "individual");
  const [notes, setNotes] = useState(submission?.doctorNotes || "");
  const [savingNotes, setSavingNotes] = useState(false);

  if (!submission) return null;

  const moduleEntries = Object.entries(submission.moduleScores || {});
  const subtestEntries = Object.values(submission.subtestScores || {});
  const strengthEntries = Object.entries(submission.strengthsProfile || {}).filter(([, val]) => val > 0);
  const bigFiveEntries = Object.entries(submission.bigFiveProfile || {});

  const sortedStrengths = [...strengthEntries].sort((a, b) => b[1] - a[1]);
  const topStrengths = sortedStrengths.slice(0, 3);
  const growthAreas = [...subtestEntries].sort((a, b) => a.percentage - b.percentage).slice(0, 3);

  const handleSaveNotes = async () => {
    setSavingNotes(true);
    try {
      const res = await api.saveKccpaSubmissionNotes(submission.id || submission._id, notes);
      showToast?.("Counsellor clinical notes saved!", "success");
      onSavedNotes?.(res.submission);
    } catch (err) {
      showToast?.(err.message || "Failed to save notes", "error");
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div className="portal-modal-backdrop" onClick={onClose}>
      <div
        className="portal-modal"
        style={{ maxWidth: 880, width: "95%", maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="portal-modal-header">
          <div>
            <h3 style={{ margin: 0 }}>
              <i className="fa-solid fa-file-medical" style={{ color: "var(--primary)" }} /> KCCPA Assessment Report
            </h3>
            <div style={{ fontSize: "0.82rem", color: "var(--light)", marginTop: 2 }}>
              ID: <strong>{submission.submissionId}</strong> • {submission.patientName}{" "}
              {submission.patientId ? `(#${submission.patientId})` : ""} •{" "}
              {EDITION_LABELS[submission.edition] || submission.edition}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button
              type="button"
              className="portal-btn portal-btn-secondary"
              style={{ padding: "6px 12px", fontSize: "0.82rem" }}
              onClick={() => window.print()}
            >
              <i className="fa-solid fa-print" /> Print / PDF
            </button>
            <button type="button" className="portal-modal-close" onClick={onClose}>
              &times;
            </button>
          </div>
        </div>

        <div className="portal-modal-body">
          {/* 3-Report Switcher */}
          <div className="portal-tabs-nav" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "individual" ? "active" : ""}`}
              onClick={() => setReportTab("individual")}
            >
              <i className="fa-solid fa-user" /> 1. Individual Report
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "parent" ? "active" : ""}`}
              onClick={() => setReportTab("parent")}
            >
              <i className="fa-solid fa-people-roof" /> 2. Parent / Guardian Report
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "counsellor" ? "active" : ""}`}
              onClick={() => setReportTab("counsellor")}
            >
              <i className="fa-solid fa-user-doctor" /> 3. Counsellor Clinical Report
            </button>
          </div>

          {/* Summary KPI Strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: 12,
              marginBottom: 20
            }}
          >
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--light)", fontWeight: 700 }}>OVERALL INDEX</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--primary)" }}>
                {submission.overallPercentage || 0}%
              </div>
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--light)", fontWeight: 700 }}>RIASEC INTEREST CODE</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--secondary)" }}>
                {submission.riasecCode || "N/A"}
              </div>
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--light)", fontWeight: 700 }}>MODULES COMPLETED</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--accent-dark)" }}>
                {(submission.modulesCompleted || []).length} / 8
              </div>
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.78rem", color: "var(--light)", fontWeight: 700 }}>TOP STRENGTH</div>
              <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--dark)", marginTop: 6 }}>
                {topStrengths[0] ? `${topStrengths[0][0]} (${topStrengths[0][1]}%)` : "—"}
              </div>
            </div>
          </div>

          {/* REPORT 1: INDIVIDUAL REPORT */}
          {reportTab === "individual" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 12 }}>
                  <i className="fa-solid fa-layer-group" style={{ color: "var(--primary)" }} /> Module-Wise Scores
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                  {moduleEntries.map(([mId, m]) => (
                    <div key={mId} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.9rem" }}>
                        <span>{m.title}</span>
                        <span style={{ color: "var(--primary)" }}>{m.percentage}%</span>
                      </div>
                      <div className="test-progress-bar-container" style={{ margin: "8px 0 4px", height: 8 }}>
                        <div className="test-progress-bar" style={{ width: `${m.percentage}%` }} />
                      </div>
                      <div style={{ fontSize: "0.76rem", color: "var(--light)" }}>
                        Score: {m.earned} / {m.max} ({m.questionsAnswered} Qs)
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {strengthEntries.length > 0 && (
                <div className="info-card" style={{ padding: 18 }}>
                  <h4 style={{ marginBottom: 12 }}>
                    <i className="fa-solid fa-bolt" style={{ color: "var(--accent-dark)" }} /> 8 Personal Strengths Profile
                  </h4>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
                    {sortedStrengths.map(([cat, pct]) => (
                      <div key={cat} style={{ background: "#f8fbfd", padding: 10, borderRadius: 8, border: "1px solid var(--border)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.86rem" }}>
                          <span>{cat}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="test-progress-bar-container" style={{ margin: "6px 0 0", height: 7 }}>
                          <div className="test-progress-bar" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {bigFiveEntries.length > 0 && (
                <div className="info-card" style={{ padding: 18 }}>
                  <h4 style={{ marginBottom: 10 }}>
                    <i className="fa-solid fa-masks-theater" style={{ color: "var(--secondary)" }} /> Big Five Personality Traits
                  </h4>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {bigFiveEntries.map(([trait, pct]) => (
                      <span key={trait} className="portal-badge secondary" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
                        {BIG_FIVE_LABELS[trait] || trait}: <strong>{pct}%</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(submission.careerSuggestions || []).length > 0 && (
                <div className="info-card" style={{ padding: 18, borderLeft: "4px solid var(--accent)" }}>
                  <h4 style={{ marginBottom: 10 }}>
                    <i className="fa-solid fa-compass" style={{ color: "var(--accent-dark)" }} /> Recommended Career &amp; Learning Directions
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7 }}>
                    {submission.careerSuggestions.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* REPORT 2: PARENT / GUARDIAN REPORT */}
          {reportTab === "parent" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="info-card" style={{ padding: 18, background: "#f8fbfd" }}>
                <h4 style={{ marginBottom: 8 }}>
                  <i className="fa-solid fa-people-roof" style={{ color: "var(--primary)" }} /> Parent / Guardian Summary
                </h4>
                <p style={{ color: "var(--dark)", lineHeight: 1.65 }}>
                  This KCCPA summary highlights <strong>{submission.patientName}</strong>&apos;s natural strengths, learning style, and
                  emerging career interests so parents and teachers can encourage growth without unnecessary pressure.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
                <div className="info-card" style={{ padding: 16, borderTop: "4px solid var(--accent)" }}>
                  <h4 style={{ marginBottom: 10, color: "var(--accent-dark)" }}>Top Natural Strengths</h4>
                  {topStrengths.length === 0 ? (
                    <p style={{ color: "var(--light)" }}>Complete more modules to populate strengths.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
                      {topStrengths.map(([cat, pct]) => (
                        <li key={cat}>
                          <strong>{cat}</strong> ({pct}%) — Strong natural inclination; encourage related projects &amp; hobbies.
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="info-card" style={{ padding: 16, borderTop: "4px solid var(--secondary)" }}>
                  <h4 style={{ marginBottom: 10, color: "var(--secondary)" }}>Areas for Gentle Support</h4>
                  {growthAreas.length === 0 ? (
                    <p style={{ color: "var(--light)" }}>No specific low-scoring subtests flagged.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
                      {growthAreas.map((g) => (
                        <li key={g.key}>
                          <strong>{g.name}</strong> ({g.percentage}%) — Benefit from guided practice &amp; encouraging routine.
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {submission.doctorNotes && (
                <div className="info-card" style={{ padding: 16, background: "var(--primary-light)", borderLeft: "4px solid var(--primary)" }}>
                  <strong>Dr. Harshalata Kole&apos;s Guidance:</strong>
                  <p style={{ margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{submission.doctorNotes}</p>
                </div>
              )}
            </div>
          )}

          {/* REPORT 3: COUNSELLOR CLINICAL REPORT */}
          {reportTab === "counsellor" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Module</th>
                      <th>Subtest / Dimension</th>
                      <th>Strength Bucket</th>
                      <th>Raw Score</th>
                      <th>Index (%)</th>
                      <th>Band</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subtestEntries.map((s) => {
                      const band = s.percentage >= 75 ? "High" : s.percentage >= 50 ? "Moderate" : "Needs Support";
                      const badgeCls = s.percentage >= 75 ? "success" : s.percentage >= 50 ? "primary" : "warning";
                      return (
                        <tr key={`${s.moduleId}-${s.key}`}>
                          <td style={{ textTransform: "capitalize", fontWeight: 700 }}>{s.moduleId}</td>
                          <td>
                            {s.name}
                            {s.nameMr ? <div style={{ fontSize: "0.75rem", color: "var(--light)" }}>{s.nameMr}</div> : null}
                          </td>
                          <td>{s.strengthCategory || "—"}</td>
                          <td>{s.earned} / {s.max}</td>
                          <td><strong>{s.percentage}%</strong></td>
                          <td><span className={`portal-badge ${badgeCls}`}>{band}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 10 }}>
                  <i className="fa-solid fa-notes-medical" style={{ color: "var(--primary)" }} /> Counsellor Notes &amp; Action Plan
                </h4>
                {isDoctor ? (
                  <>
                    <div className="portal-form-group">
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Write stream/career recommendations, emotional support plan, or follow-up homeopathic/counselling notes..."
                      />
                    </div>
                    <button
                      type="button"
                      className="portal-btn portal-btn-primary"
                      disabled={savingNotes}
                      onClick={handleSaveNotes}
                    >
                      <i className="fa-solid fa-floppy-disk" /> {savingNotes ? "Saving..." : "Save Counsellor Notes"}
                    </button>
                  </>
                ) : (
                  <p style={{ margin: 0, color: submission.doctorNotes ? "var(--dark)" : "var(--light)", whiteSpace: "pre-wrap" }}>
                    {submission.doctorNotes || "Pending review by Dr. Harshalata Kole. Book a counselling follow-up for detailed interpretation."}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
