import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../services/api";
import { CLINIC_INFO } from "../data/clinicInfo";

const EDITION_LABELS = {
  junior: "KCCPA-C (8–11 Yrs)",
  explorer: "KCCPA-J (12–14 Yrs)",
  career: "KCCPA-S (15–17 Yrs)",
  professional: "KCCPA-Y (18–25 Yrs)",
  advanced: "KCCPA-A (26+ Yrs)"
};

const BIG_FIVE_LABELS = {
  openness: "Openness to Experience",
  conscientiousness: "Conscientiousness",
  extraversion: "Extraversion (vs. Quiet/Independent)",
  agreeableness: "Agreeableness",
  assertiveness: "Assertiveness & Flexibility",
  emotional_stability: "Emotional Stability"
};

const REPORT_TITLES = {
  individual: "1. Individual Profile & Career Clusters",
  parent: "2. Parent / Guardian Summary",
  counsellor: "3. Counsellor Clinical & Validity Report",
  plan: "4. Counsellor Interview & Action Plan"
};

const INTERVIEW_QUESTIONS = [
  "What activities make you lose track of time?",
  "Which subjects/tasks feel easier or more enjoyable than others?",
  "Which activities do you avoid, and why?",
  "Describe a time you solved a difficult problem.",
  "Describe a time you helped someone.",
  "What type of environment helps you work well?",
  "What matters more right now: security, income, independence, helping, creativity, recognition, learning, or balance?",
  "Who influences your career decision?",
  "What constraints should be considered—education, finances, location, family responsibilities, or accessibility?",
  "What three careers are you currently considering?",
  "What would you like to learn or try before making a decision?"
];

const DEFAULT_DISCLAIMER =
  "IMPORTANT: KCCPA™ v1.0 is a practitioner-designed screening and counselling framework. It is NOT a standardized IQ test, diagnostic psychological test, or clinically validated personality test, and must not be used to diagnose ADHD, autism, depression, anxiety, or intellectual disability.";

function getBand(pct) {
  if (pct >= 80) return { label: "Very High", cls: "success" };
  if (pct >= 60) return { label: "High", cls: "primary" };
  if (pct >= 40) return { label: "Moderate", cls: "secondary" };
  if (pct >= 20) return { label: "Low", cls: "warning" };
  return { label: "Very Low", cls: "danger" };
}

export default function KccpaReportModal({ submission, onClose, isDoctor = false, onSavedNotes, showToast }) {
  const [reportTab, setReportTab] = useState(isDoctor ? "counsellor" : "individual");
  const [notes, setNotes] = useState(submission?.doctorNotes || "");
  const [interview, setInterview] = useState(submission?.counsellorInterview || {});
  const [actionPlan, setActionPlan] = useState({
    days30: submission?.actionPlan?.days30 || "",
    days90: submission?.actionPlan?.days90 || "",
    months12: submission?.actionPlan?.months12 || "",
    decisionOptions: submission?.actionPlan?.decisionOptions || "",
    followUpDate: submission?.actionPlan?.followUpDate || ""
  });
  const [savingNotes, setSavingNotes] = useState(false);

  useEffect(() => {
    if (!submission) return;
    setNotes(submission.doctorNotes || "");
    setInterview(submission.counsellorInterview || {});
    setActionPlan({
      days30: submission.actionPlan?.days30 || "",
      days90: submission.actionPlan?.days90 || "",
      months12: submission.actionPlan?.months12 || "",
      decisionOptions: submission.actionPlan?.decisionOptions || "",
      followUpDate: submission.actionPlan?.followUpDate || ""
    });
    document.body.classList.add("kccpa-report-open");
    return () => {
      document.body.classList.remove("kccpa-report-open");
    };
  }, [submission]);

  if (!submission) return null;

  const moduleEntries = Object.entries(submission.moduleScores || {});
  const subtestEntries = Object.values(submission.subtestScores || {});
  const strengthEntries = Object.entries(submission.strengthsProfile || {}).filter(([, val]) => val > 0);
  const bigFiveEntries = Object.entries(submission.bigFiveProfile || {});
  const clusterEntries = submission.careerClusters || [];
  const validity = submission.validityFlags || {};

  const sortedStrengths = [...strengthEntries].sort((a, b) => b[1] - a[1]);
  const topStrengths = sortedStrengths.slice(0, 3);
  const growthAreas = [...subtestEntries].sort((a, b) => a.percentage - b.percentage).slice(0, 3);

  const handleSaveCounsellorRecord = async () => {
    setSavingNotes(true);
    try {
      const res = await api.saveKccpaSubmissionNotes(submission.id || submission._id, {
        doctorNotes: notes,
        counsellorInterview: interview,
        actionPlan
      });
      showToast?.("Counsellor notes, interview & action plan saved!", "success");
      onSavedNotes?.(res.submission);
    } catch (err) {
      showToast?.(err.message || "Failed to save clinical record", "error");
    } finally {
      setSavingNotes(false);
    }
  };

  const modalContent = (
    <div className="portal-modal-backdrop kccpa-report-backdrop" onClick={onClose}>
      <div
        className="portal-modal kccpa-report-modal"
        style={{ maxWidth: 920, width: "95%", maxHeight: "90vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Print-only Clinic Letterhead */}
        <div
          className="print-only-block"
          style={{
            display: "none",
            borderBottom: "2px solid var(--primary)",
            padding: "12px 24px",
            marginBottom: 8,
            background: "#f8fbfd"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--primary-dark)" }}>
                {CLINIC_INFO.clinicName}
              </div>
              <div style={{ fontSize: "0.8rem", color: "var(--dark)" }}>
                {CLINIC_INFO.doctorName} ({CLINIC_INFO.credentials}) • {CLINIC_INFO.address}
              </div>
            </div>
            <div style={{ textAlign: "right", fontSize: "0.78rem", color: "var(--light)" }}>
              <div>{REPORT_TITLES[reportTab]}</div>
              <div>{submission.version || "KCCPA™ v1.0"} • {new Date(submission.createdAt || Date.now()).toLocaleDateString()}</div>
            </div>
          </div>
        </div>

        <div className="portal-modal-header">
          <div>
            <h3 style={{ margin: 0 }}>
              <i className="fa-solid fa-file-medical" style={{ color: "var(--primary)" }} /> KCCPA™ Assessment Report
            </h3>
            <div style={{ fontSize: "0.82rem", color: "var(--light)", marginTop: 2 }}>
              ID: <strong>{submission.submissionId}</strong> • {submission.patientName}{" "}
              {submission.patientId ? `(#${submission.patientId})` : ""} •{" "}
              {submission.formCode || EDITION_LABELS[submission.edition] || submission.edition}
              {submission.respondent ? ` • Respondent: ${submission.respondent}` : ""}
            </div>
          </div>
          <div className="no-print" style={{ display: "flex", gap: 8, alignItems: "center" }}>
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
          {/* 4-Report Switcher */}
          <div
            className="portal-tabs-nav no-print"
            style={{ marginBottom: 16, flexWrap: "wrap", overflowX: "visible", gap: 6 }}
          >
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "individual" ? "active" : ""}`}
              onClick={() => setReportTab("individual")}
            >
              <i className="fa-solid fa-user" /> 1. Individual &amp; Clusters
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "parent" ? "active" : ""}`}
              onClick={() => setReportTab("parent")}
            >
              <i className="fa-solid fa-people-roof" /> 2. Parent / Guardian
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "counsellor" ? "active" : ""}`}
              onClick={() => setReportTab("counsellor")}
            >
              <i className="fa-solid fa-user-doctor" /> 3. Counsellor &amp; Validity
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${reportTab === "plan" ? "active" : ""}`}
              onClick={() => setReportTab("plan")}
            >
              <i className="fa-solid fa-comments" /> 4. Interview &amp; Action Plan
            </button>
          </div>

          {/* Mandatory Clinical & Ethical Disclaimer */}
          <div
            style={{
              background: "#fff8eb",
              border: "1px solid #f6d58e",
              borderLeft: "4px solid #d97706",
              borderRadius: 10,
              padding: "10px 14px",
              fontSize: "0.78rem",
              color: "#78350f",
              marginBottom: 16,
              lineHeight: 1.5
            }}
          >
            <i className="fa-solid fa-circle-info" /> {DEFAULT_DISCLAIMER}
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
              <div style={{ fontSize: "0.74rem", color: "var(--light)", fontWeight: 700 }}>OVERALL INDEX (PROVISIONAL)</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--primary)" }}>
                {submission.overallPercentage || 0}%
              </div>
              <span className={`portal-badge ${getBand(submission.overallPercentage || 0).cls}`} style={{ fontSize: "0.72rem" }}>
                {getBand(submission.overallPercentage || 0).label}
              </span>
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.74rem", color: "var(--light)", fontWeight: 700 }}>RIASEC INTEREST CODE</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--secondary)" }}>
                {submission.riasecCode || "N/A"}
              </div>
              {submission.riasecSpread > 0 && (
                <div style={{ fontSize: "0.72rem", color: "var(--light)" }}>
                  Spread: {submission.riasecSpread}% {submission.riasecSpread < 25 ? "(Broad)" : "(Focused)"}
                </div>
              )}
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.74rem", color: "var(--light)", fontWeight: 700 }}>DOMAINS COMPLETED</div>
              <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--accent-dark)" }}>
                {(submission.modulesCompleted || []).length} / 10
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--light)" }}>
                Validity: <strong>{validity.status || "Valid"}</strong>
              </div>
            </div>
            <div className="info-card" style={{ padding: 14, textAlign: "center" }}>
              <div style={{ fontSize: "0.74rem", color: "var(--light)", fontWeight: 700 }}>LEADING STRENGTH</div>
              <div style={{ fontSize: "1.08rem", fontWeight: 800, color: "var(--dark)", marginTop: 6 }}>
                {topStrengths[0] ? `${topStrengths[0][0]} (${topStrengths[0][1]}%)` : "—"}
              </div>
            </div>
          </div>

          {submission.referralPurpose && (
            <div className="info-card" style={{ padding: 12, marginBottom: 16, fontSize: "0.86rem" }}>
              <strong>Referral Purpose / Decision Context:</strong> {submission.referralPurpose}
            </div>
          )}

          {/* REPORT 1: INDIVIDUAL PROFILE & 13 CAREER CLUSTERS */}
          {reportTab === "individual" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 12 }}>
                  <i className="fa-solid fa-layer-group" style={{ color: "var(--primary)" }} /> Domain-Wise Profile (Normalized 0–100%)
                </h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
                  {moduleEntries.map(([mId, m]) => {
                    const band = m.band || getBand(m.percentage).label;
                    return (
                      <div key={mId} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "0.9rem" }}>
                          <span>
                            {m.domainCode ? `[${m.domainCode}] ` : ""}
                            {m.title}
                          </span>
                          <span style={{ color: "var(--primary)" }}>
                            {m.percentage}% ({band})
                          </span>
                        </div>
                        <div className="test-progress-bar-container" style={{ margin: "8px 0 4px", height: 8 }}>
                          <div className="test-progress-bar" style={{ width: `${m.percentage}%` }} />
                        </div>
                        <div style={{ fontSize: "0.76rem", color: "var(--light)" }}>
                          Raw Score: {m.earned} (Range {m.min ?? 0}–{m.max}, {m.questionsAnswered} items)
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 13 Career Clusters 100-Pt Algorithm */}
              {clusterEntries.length > 0 && (
                <div className="info-card" style={{ padding: 18, borderLeft: "4px solid var(--accent)" }}>
                  <h4 style={{ marginBottom: 4 }}>
                    <i className="fa-solid fa-compass" style={{ color: "var(--accent-dark)" }} /> Top Exploratory Career Clusters (100-Point Index)
                  </h4>
                  <p style={{ fontSize: "0.8rem", color: "var(--light)", marginBottom: 12 }}>
                    Represents <em>higher alignment on your current self-report profile</em> across Interests (30), Aptitude (25),
                    Work-Style (15), Values (10), Social/Emotional (10), and Readiness (10)—not a guaranteed career prediction.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {clusterEntries.map((c, idx) => (
                      <div key={c.id || idx} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 12, background: "#fbfdff" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                          <strong>
                            #{idx + 1} {c.name}
                          </strong>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            {c.insufficientAptitude && (
                              <span className="portal-badge warning" style={{ fontSize: "0.72rem" }}>
                                Aptitude: Insufficient Data
                              </span>
                            )}
                            <span className="portal-badge primary">{c.index}% Alignment</span>
                          </div>
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "var(--dark)", marginTop: 4 }}>
                          <strong>Sample Pathways:</strong> {c.examplePathways}
                        </div>
                        <div style={{ fontSize: "0.74rem", color: "var(--light)", marginTop: 4 }}>
                          Breakdown — Interest: {c.interestFit ?? "N/A"}/30 • Aptitude: {c.aptitudeFit ?? "N/A"}/25 • Work-Style:{" "}
                          {c.workStyleFit ?? "N/A"}/15 • Values: {c.valuesFit ?? "N/A"}/10 • Social/Emo: {c.socialEmotionalFit ?? "N/A"}/10 •
                          Readiness: {c.readinessFit ?? "N/A"}/10
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {strengthEntries.length > 0 && (
                <div className="info-card" style={{ padding: 18 }}>
                  <h4 style={{ marginBottom: 12 }}>
                    <i className="fa-solid fa-bolt" style={{ color: "var(--accent-dark)" }} /> Integrated Personal Strengths Pattern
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
                  <h4 style={{ marginBottom: 6 }}>
                    <i className="fa-solid fa-masks-theater" style={{ color: "var(--secondary)" }} /> Personality &amp; Work-Style Continuums
                  </h4>
                  <p style={{ fontSize: "0.78rem", color: "var(--light)", marginBottom: 10 }}>
                    Descriptive preferences on a continuum (rather than fixed personality labels).
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {bigFiveEntries.map(([trait, pct]) => (
                      <span key={trait} className="portal-badge secondary" style={{ padding: "6px 12px", fontSize: "0.84rem" }}>
                        {BIG_FIVE_LABELS[trait] || trait}: <strong>{pct}%</strong> ({getBand(pct).label})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Section 20 Client-Facing Conclusion */}
              <div className="info-card" style={{ padding: 16, background: "#f8fbfd", fontSize: "0.85rem", lineHeight: 1.6 }}>
                <strong>Next Step Guidance:</strong> Your KCCPA profile is a snapshot of your current interests, abilities and preferences—not a
                permanent label. Test your leading career hypotheses through conversations with professionals, projects, courses, volunteering or
                internships alongside academic performance and family/financial considerations.
              </div>
            </div>
          )}

          {/* REPORT 2: PARENT / GUARDIAN REPORT */}
          {reportTab === "parent" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="info-card" style={{ padding: 18, background: "#f8fbfd" }}>
                <h4 style={{ marginBottom: 8 }}>
                  <i className="fa-solid fa-people-roof" style={{ color: "var(--primary)" }} /> Parent / Guardian Discussion Guide
                </h4>
                <p style={{ color: "var(--dark)", lineHeight: 1.65 }}>
                  This summary highlights <strong>{submission.patientName}</strong>&apos;s current interests, learning preferences, and emerging
                  strengths to guide supportive conversations at home—without forcing premature career commitment or rigid labels.
                </p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
                <div className="info-card" style={{ padding: 16, borderTop: "4px solid var(--accent)" }}>
                  <h4 style={{ marginBottom: 10, color: "var(--accent-dark)" }}>Emerging Strengths</h4>
                  {topStrengths.length === 0 ? (
                    <p style={{ color: "var(--light)" }}>Complete more domains to populate strengths.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
                      {topStrengths.map(([cat, pct]) => (
                        <li key={cat}>
                          <strong>{cat}</strong> ({pct}%) — Encourage practical projects, hobbies &amp; real-world exposure in this area.
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="info-card" style={{ padding: 16, borderTop: "4px solid var(--secondary)" }}>
                  <h4 style={{ marginBottom: 10, color: "var(--secondary)" }}>Skill-Building Priorities</h4>
                  {growthAreas.length === 0 ? (
                    <p style={{ color: "var(--light)" }}>No specific low-scoring subtests flagged.</p>
                  ) : (
                    <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
                      {growthAreas.map((g) => (
                        <li key={g.key}>
                          <strong>{g.name}</strong> ({g.percentage}%) — Responds well to calm mentoring and structured practice.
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

          {/* REPORT 3: COUNSELLOR CLINICAL & RESPONSE VALIDITY REPORT */}
          {reportTab === "counsellor" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Response Validity & Quality Check Card (Section 13) */}
              <div
                className="info-card"
                style={{
                  padding: 16,
                  borderLeft: `4px solid ${validity.status === "Review Recommended" ? "#d97706" : "var(--accent)"}`
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <h4 style={{ margin: 0 }}>
                    <i className="fa-solid fa-shield-halved" style={{ color: "var(--primary)" }} /> Response Validity &amp; Administration Quality
                  </h4>
                  <span className={`portal-badge ${validity.status === "Review Recommended" ? "warning" : "success"}`}>
                    {validity.status || "Valid"}
                  </span>
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--dark)", marginTop: 8 }}>
                  Items Answered: <strong>{validity.answeredCount || (submission.answers || []).length}</strong> • Time:{" "}
                  <strong>{submission.durationSeconds ? `${Math.round(submission.durationSeconds / 60)}m ${submission.durationSeconds % 60}s` : "—"}</strong>{" "}
                  {validity.avgSecondsPerItem !== null && validity.avgSecondsPerItem !== undefined
                    ? `(${validity.avgSecondsPerItem}s/item)`
                    : ""}{" "}
                  • Straight-Line Index: <strong>{validity.straightLineRatio ?? 0}%</strong>
                </div>
                {(validity.flags || []).length > 0 && (
                  <ul style={{ margin: "8px 0 0", paddingLeft: 18, color: "#92400e", fontSize: "0.82rem" }}>
                    {validity.flags.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Domain</th>
                      <th>Subscale</th>
                      <th>Raw Score</th>
                      <th>Range</th>
                      <th>Index (%)</th>
                      <th>Provisional Band</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subtestEntries.map((s) => {
                      const band = getBand(s.percentage);
                      return (
                        <tr key={`${s.moduleId}-${s.key}`}>
                          <td style={{ textTransform: "capitalize", fontWeight: 700 }}>{s.moduleId}</td>
                          <td>
                            {s.name}
                            {s.nameMr ? <div style={{ fontSize: "0.75rem", color: "var(--light)" }}>{s.nameMr}</div> : null}
                          </td>
                          <td>{s.earned}</td>
                          <td>
                            {s.min ?? 0}–{s.max}
                          </td>
                          <td>
                            <strong>{s.percentage}%</strong>
                          </td>
                          <td>
                            <span className={`portal-badge ${band.cls}`}>{band.label}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 10 }}>
                  <i className="fa-solid fa-notes-medical" style={{ color: "var(--primary)" }} /> Counsellor Clinical Notes &amp; Limitations
                </h4>
                {isDoctor ? (
                  <>
                    <div className="portal-form-group">
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Summarize pattern across domains, educational/career exploration priorities, limitations & follow-up recommendations..."
                      />
                    </div>
                    <button
                      type="button"
                      className="portal-btn portal-btn-primary no-print"
                      disabled={savingNotes}
                      onClick={handleSaveCounsellorRecord}
                    >
                      <i className="fa-solid fa-floppy-disk" /> {savingNotes ? "Saving..." : "Save Counsellor Record"}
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

          {/* REPORT 4: COUNSELLOR 11-QUESTION INTERVIEW & 30/90/365 ACTION PLAN */}
          {reportTab === "plan" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 10 }}>
                  <i className="fa-solid fa-comments" style={{ color: "var(--primary)" }} /> Core Counsellor Interview (11 Structured Prompts)
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {INTERVIEW_QUESTIONS.map((qText, idx) => {
                    const key = `q${idx + 1}`;
                    return (
                      <div key={key} style={{ borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>
                        <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: 4 }}>
                          {idx + 1}. {qText}
                        </div>
                        {isDoctor ? (
                          <input
                            type="text"
                            value={interview[key] || ""}
                            onChange={(e) => setInterview((prev) => ({ ...prev, [key]: e.target.value }))}
                            placeholder="Record client response / observation..."
                            style={{ width: "100%", padding: "6px 10px", borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.84rem" }}
                          />
                        ) : (
                          <div style={{ fontSize: "0.84rem", color: interview[key] ? "var(--dark)" : "var(--light)" }}>
                            {interview[key] || "To be discussed during counselling session."}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="info-card" style={{ padding: 18 }}>
                <h4 style={{ marginBottom: 10 }}>
                  <i className="fa-solid fa-road" style={{ color: "var(--secondary)" }} /> Decision Matrix &amp; 30 / 90 / 365-Day Action Plan
                </h4>
                {isDoctor ? (
                  <>
                    <div className="portal-form-group">
                      <label>3–5 Career / Stream Options Being Compared (Decision Matrix)</label>
                      <textarea
                        rows={2}
                        value={actionPlan.decisionOptions}
                        onChange={(e) => setActionPlan({ ...actionPlan, decisionOptions: e.target.value })}
                        placeholder="Compare 3-5 leading options against client criteria, prerequisites, cost & family context..."
                      />
                    </div>
                    <div className="portal-form-row">
                      <div className="portal-form-group">
                        <label>30-Day Immediate Actions</label>
                        <textarea
                          rows={2}
                          value={actionPlan.days30}
                          onChange={(e) => setActionPlan({ ...actionPlan, days30: e.target.value })}
                          placeholder="Informational interviews, skill tryouts, study habits..."
                        />
                      </div>
                      <div className="portal-form-group">
                        <label>90-Day Milestones</label>
                        <textarea
                          rows={2}
                          value={actionPlan.days90}
                          onChange={(e) => setActionPlan({ ...actionPlan, days90: e.target.value })}
                          placeholder="Projects, internships, entrance prep..."
                        />
                      </div>
                    </div>
                    <div className="portal-form-row">
                      <div className="portal-form-group">
                        <label>12-Month Direction</label>
                        <textarea
                          rows={2}
                          value={actionPlan.months12}
                          onChange={(e) => setActionPlan({ ...actionPlan, months12: e.target.value })}
                          placeholder="Course applications, portfolio, review..."
                        />
                      </div>
                      <div className="portal-form-group">
                        <label>Follow-up Review Date</label>
                        <input
                          type="date"
                          value={actionPlan.followUpDate}
                          onChange={(e) => setActionPlan({ ...actionPlan, followUpDate: e.target.value })}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="portal-btn portal-btn-primary no-print"
                      disabled={savingNotes}
                      onClick={handleSaveCounsellorRecord}
                    >
                      <i className="fa-solid fa-floppy-disk" /> {savingNotes ? "Saving..." : "Save Interview & Action Plan"}
                    </button>
                  </>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.86rem" }}>
                    <div><strong>Options Compared:</strong> {actionPlan.decisionOptions || "—"}</div>
                    <div><strong>30-Day Actions:</strong> {actionPlan.days30 || "—"}</div>
                    <div><strong>90-Day Milestones:</strong> {actionPlan.days90 || "—"}</div>
                    <div><strong>12-Month Direction:</strong> {actionPlan.months12 || "—"}</div>
                    <div><strong>Follow-up Date:</strong> {actionPlan.followUpDate || "—"}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
