import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { api } from "../services/api";
import KccpaReportModal from "../components/KccpaReportModal";

function inferEditionFromAge(ageVal) {
  const age = Number(ageVal);
  if (!age || isNaN(age)) return "career";
  if (age <= 11) return "junior";
  if (age <= 14) return "explorer";
  if (age <= 17) return "career";
  if (age <= 25) return "professional";
  return "advanced";
}

export default function AssessmentsPage() {
  const { patient, showToast } = useApp();
  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [editions, setEditions] = useState([]);
  const [modules, setModules] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [selectedEdition, setSelectedEdition] = useState(searchParams.get("edition") || "career");
  const [language, setLanguage] = useState(searchParams.get("lang") || "both");
  const [selectedProfile, setSelectedProfile] = useState("self");

  const [takerForm, setTakerForm] = useState({
    patientId: patient?.patientId || "",
    patientName: patient?.name || "",
    patientEmail: patient?.email || "",
    patientPhone: patient?.phone || "",
    age: "",
    respondent: "Self",
    referralPurpose: ""
  });

  // Active test runner state
  const [activeRunner, setActiveRunner] = useState(null); // { mode, moduleIds, questions, currentIdx, startedAt, assignmentId }
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedIndex }
  const [submitting, setSubmitting] = useState(false);
  const [completedReport, setCompletedReport] = useState(null);

  useEffect(() => {
    if (patient) {
      if (selectedProfile === "self") {
        setTakerForm((prev) => ({
          ...prev,
          patientId: patient.patientId || "",
          patientName: patient.name || "",
          patientEmail: patient.email || "",
          patientPhone: patient.phone || ""
        }));
      } else {
        const fam = (patient.familyMembers || []).find(
          (m) => m.patientId === selectedProfile || m._id === selectedProfile
        );
        if (fam) {
          setTakerForm({
            patientId: fam.patientId || patient.patientId || "",
            patientName: fam.name || "",
            patientEmail: patient.email || "",
            patientPhone: patient.phone || "",
            age: fam.age ? String(fam.age) : ""
          });
          if (fam.age) setSelectedEdition(inferEditionFromAge(fam.age));
        }
      }
    }
  }, [patient, selectedProfile]);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const cfg = await api.getKccpaConfig(false);
      setEditions(cfg.editions || []);
      setModules(cfg.modules || []);

      if (patient) {
        const asg = await api.getKccpaAssignments({
          email: patient.email,
          phone: patient.phone,
          patientId: patient.patientId
        }).catch(() => []);
        setAssignments(asg || []);
      }
    } catch (err) {
      showToast(err.message || "Could not load KCCPA assessment configuration", "error");
    } finally {
      setLoading(false);
    }
  }, [patient, showToast]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const editionModules = useMemo(() => {
    return modules.filter(
      (m) => !m.enabledEditions || m.enabledEditions.length === 0 || m.enabledEditions.includes(selectedEdition)
    );
  }, [modules, selectedEdition]);

  const hasAssignmentFor = useCallback(
    (moduleId) => {
      return assignments.some(
        (a) =>
          a.status !== "completed" &&
          a.edition === selectedEdition &&
          (!a.moduleIds || a.moduleIds.length === 0 || a.moduleIds.includes(moduleId))
      );
    },
    [assignments, selectedEdition]
  );

  const canAccessModule = useCallback(
    (mod) => {
      if (mod.accessMode === "public") return { allowed: true };
      if (mod.accessMode === "patient_login") {
        return patient
          ? { allowed: true }
          : { allowed: false, reason: "Patient login required" };
      }
      if (mod.accessMode === "doctor_assigned") {
        if (!patient) return { allowed: false, reason: "Doctor assignment required (Please login)" };
        return hasAssignmentFor(mod.moduleId)
          ? { allowed: true }
          : { allowed: false, reason: "Assigned by Doctor only" };
      }
      return { allowed: true };
    },
    [patient, hasAssignmentFor]
  );

  const startAssessment = async ({ moduleIds, mode, editionOverride, assignmentId }) => {
    const targetEdition = editionOverride || selectedEdition;
    if (!takerForm.patientName.trim()) {
      showToast("Please enter participant name before starting the test.", "error");
      return;
    }
    try {
      const qs = await api.getKccpaQuestions({
        edition: targetEdition,
        moduleIds: moduleIds.join(",")
      });
      if (!qs || qs.length === 0) {
        showToast("No active questions found for this selection. Please ask Doctor to enable or add questions.", "error");
        return;
      }
      setAnswers({});
      setActiveRunner({
        mode,
        edition: targetEdition,
        moduleIds,
        questions: qs,
        currentIdx: 0,
        startedAt: Date.now(),
        assignmentId: assignmentId || ""
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      showToast(err.message || "Failed to load assessment questions", "error");
    }
  };

  // Auto-launch if coming from Patient Portal assignment link
  useEffect(() => {
    const qAssignmentId = searchParams.get("assignmentId");
    const qMods = searchParams.get("modules");
    const qEdition = searchParams.get("edition");
    if (!loading && modules.length > 0 && qAssignmentId && !activeRunner && takerForm.patientName) {
      const modList = qMods
        ? qMods.split(",").filter(Boolean)
        : modules.map((m) => m.moduleId);
      startAssessment({
        moduleIds: modList,
        mode: modList.length > 1 ? "battery" : "single",
        editionOverride: qEdition || selectedEdition,
        assignmentId: qAssignmentId
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, modules.length, searchParams]);

  const handleSelectOption = (questionId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitTest = async () => {
    if (!activeRunner) return;
    const answerList = Object.entries(answers).map(([questionId, selectedIndex]) => ({
      questionId,
      selectedIndex
    }));

    if (answerList.length === 0) {
      showToast("Please answer at least one question before submitting.", "error");
      return;
    }

    const unanswered = activeRunner.questions.length - answerList.length;
    if (
      unanswered > 0 &&
      !window.confirm(`You have ${unanswered} unanswered question(s). Submit assessment now?`)
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const durationSeconds = Math.max(1, Math.round((Date.now() - activeRunner.startedAt) / 1000));
      const res = await api.submitKccpaAssessment({
        ...takerForm,
        edition: activeRunner.edition,
        language,
        mode: activeRunner.mode,
        answers: answerList,
        totalPresented: activeRunner.questions.length,
        durationSeconds,
        assignmentId: activeRunner.assignmentId
      });
      setActiveRunner(null);
      setCompletedReport(res.submission);
      showToast("KCCPA Assessment submitted and scored!", "success");
      loadConfig();
    } catch (err) {
      showToast(err.message || "Submission failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // RENDER TEST RUNNER VIEW
  if (activeRunner) {
    const questions = activeRunner.questions;
    const q = questions[activeRunner.currentIdx];
    const modMeta = modules.find((m) => m.moduleId === q.moduleId);
    const subMeta = modMeta?.subtests?.find((s) => s.key === q.subtestKey);
    const answeredCount = Object.keys(answers).length;
    const pct = Math.round((answeredCount / questions.length) * 100);
    const selectedOpt = answers[q.id || q._id];

    return (
      <div className="page-section" style={{ maxWidth: 920 }}>
        <div className="test-taking-wrapper">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <span className="portal-badge primary" style={{ marginRight: 8 }}>
                {editions.find((e) => e.key === activeRunner.edition)?.name || activeRunner.edition}
              </span>
              <span className="portal-badge secondary">
                {modMeta?.title || q.moduleId}
              </span>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.84rem" }}
              >
                <option value="both">English + मराठी</option>
                <option value="en">English Only</option>
                <option value="mr">मराठी Only</option>
              </select>
              <button
                type="button"
                className="portal-btn portal-btn-danger"
                style={{ padding: "6px 12px", fontSize: "0.82rem" }}
                onClick={() => {
                  if (window.confirm("Exit current test? Your unsaved answers will be cleared.")) {
                    setActiveRunner(null);
                  }
                }}
              >
                Exit
              </button>
            </div>
          </div>

          <div className="test-progress-bar-container">
            <div className="test-progress-bar" style={{ width: `${pct}%` }} />
          </div>
          <div className="test-progress-text">
            <span>
              Question {activeRunner.currentIdx + 1} of {questions.length} • Subtest:{" "}
              <strong>{subMeta?.name || q.subtestKey}</strong>
            </span>
            <span>{answeredCount} Answered ({pct}%)</span>
          </div>

          {/* Question Card */}
          <div className={`test-question-item ${selectedOpt !== undefined ? "answered" : ""}`}>
            <div className="test-question-title">
              <span className="test-question-number">{activeRunner.currentIdx + 1}</span>
              <span>
                {subMeta?.name || q.subtestKey}
                {language !== "en" && subMeta?.nameMr ? ` (${subMeta.nameMr})` : ""}
              </span>
            </div>

            {language !== "mr" && (
              <div className="test-question-text" style={{ color: "var(--dark)", fontWeight: 600, fontSize: "1.03rem" }}>
                {q.prompt}
              </div>
            )}
            {language !== "en" && q.promptMr && (
              <div
                className="test-question-text"
                style={{
                  color: language === "mr" ? "var(--dark)" : "var(--primary-dark)",
                  fontWeight: language === "mr" ? 600 : 500,
                  fontSize: language === "mr" ? "1.03rem" : "0.94rem",
                  marginTop: language === "both" ? -6 : 0
                }}
              >
                {q.promptMr}
              </div>
            )}

            <div className="test-options-row" style={{ gridTemplateColumns: "1fr" }}>
              {(q.options || []).map((opt, idx) => {
                const isSel = selectedOpt === idx;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`test-option-btn ${isSel ? "selected" : ""}`}
                    onClick={() => handleSelectOption(q.id || q._id, idx)}
                  >
                    <span
                      style={{
                        minWidth: 26,
                        height: 26,
                        borderRadius: "50%",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: isSel ? "rgba(255,255,255,0.25)" : "var(--primary-light)",
                        color: isSel ? "#fff" : "var(--primary)",
                        fontSize: "0.82rem",
                        fontWeight: 800
                      }}
                    >
                      {letter}
                    </span>
                    <div style={{ textAlign: "left" }}>
                      {language !== "mr" && <div>{opt.text}</div>}
                      {language !== "en" && opt.textMr && (
                        <div style={{ fontSize: language === "both" ? "0.82rem" : "0.94rem", opacity: isSel ? 0.95 : 0.85 }}>
                          {opt.textMr}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <button
              type="button"
              className="portal-btn portal-btn-secondary"
              disabled={activeRunner.currentIdx === 0}
              onClick={() => setActiveRunner((r) => ({ ...r, currentIdx: Math.max(0, r.currentIdx - 1) }))}
            >
              <i className="fa-solid fa-arrow-left" /> Previous
            </button>

            <div style={{ display: "flex", gap: 10 }}>
              {activeRunner.currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  className="portal-btn portal-btn-primary"
                  onClick={() =>
                    setActiveRunner((r) => ({ ...r, currentIdx: Math.min(questions.length - 1, r.currentIdx + 1) }))
                  }
                >
                  Next <i className="fa-solid fa-arrow-right" />
                </button>
              ) : null}

              <button
                type="button"
                className="portal-btn portal-btn-plum"
                disabled={submitting}
                onClick={handleSubmitTest}
              >
                <i className="fa-solid fa-check-double" /> {submitting ? "Scoring..." : "Submit Assessment"}
              </button>
            </div>
          </div>

          {/* Quick Question Jump Pills */}
          <div style={{ marginTop: 22, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--light)", marginBottom: 8 }}>
              Question Navigator:
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {questions.map((item, idx) => {
                const isDone = answers[item.id || item._id] !== undefined;
                const isCurr = idx === activeRunner.currentIdx;
                return (
                  <button
                    key={item.id || item._id}
                    type="button"
                    onClick={() => setActiveRunner((r) => ({ ...r, currentIdx: idx }))}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 6,
                      border: isCurr ? "2px solid var(--secondary)" : "1px solid var(--border)",
                      background: isDone ? "var(--primary)" : "#fff",
                      color: isDone ? "#fff" : "var(--dark)",
                      fontWeight: 700,
                      fontSize: "0.78rem",
                      cursor: "pointer"
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MAIN CATALOG & EDITION SELECTOR VIEW
  const accessibleBatteryModules = editionModules.filter(
    (m) => m.moduleId !== "parent_obs" && canAccessModule(m).allowed
  );
  const totalSampleQuestionsInEdition = accessibleBatteryModules.reduce(
    (sum, m) => sum + (m.questionCounts?.byEdition?.[selectedEdition] || 0),
    0
  );

  return (
    <div className="page-section" style={{ maxWidth: 1240 }}>
      {/* Hero Banner */}
      <div className="tests-header-banner">
        <h2>
          <i className="fa-solid fa-brain" /> KCCPA™ v1.0 — Kole Comprehensive Career &amp; Personality Assessment
        </h2>
        <p>
          9-Domain Bilingual Screening &amp; Counselling Framework (English &amp; मराठी) across 5 Age Forms (KCCPA-C to KCCPA-A) —
          Interest, Aptitude Prototype, Work Style, Emotional, Social, Behavioural, Values, Learning &amp; Career Readiness.
        </p>
        <div className="tests-safe-pill">
          <i className="fa-solid fa-shield-heart" /> Screening &amp; Counselling Tool (Not an IQ or Clinical Diagnostic Test) • Dr. Harshalata Kole (MA Psychology)
        </div>
      </div>

      {/* Step 1: Participant & Language & Edition Bar */}
      <div className="info-card" style={{ marginBottom: 26, padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: "1.12rem" }}>
            <i className="fa-solid fa-sliders" style={{ color: "var(--primary)" }} /> Step 1: Select Participant, Age Edition &amp; Language
          </h3>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--light)" }}>Language:</span>
            {[
              { id: "both", label: "English + मराठी" },
              { id: "en", label: "English" },
              { id: "mr", label: "मराठी" }
            ].map((l) => (
              <button
                key={l.id}
                type="button"
                className={`portal-filter-pill ${language === l.id ? "active" : ""}`}
                onClick={() => setLanguage(l.id)}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Participant Details */}
        <div className="portal-form-row" style={{ marginBottom: 14 }}>
          {patient && (patient.familyMembers || []).length > 0 && (
            <div className="portal-form-group">
              <label>Taking Test For</label>
              <select value={selectedProfile} onChange={(e) => setSelectedProfile(e.target.value)}>
                <option value="self">
                  Self — {patient.name} (#{patient.patientId || "01"})
                </option>
                {(patient.familyMembers || []).map((m) => (
                  <option key={m._id || m.patientId} value={m.patientId || m._id}>
                    {m.name} ({m.relation}{m.age ? `, ${m.age} yrs` : ""}) — #{m.patientId}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="portal-form-group">
            <label>Participant Full Name *</label>
            <input
              type="text"
              value={takerForm.patientName}
              onChange={(e) => setTakerForm({ ...takerForm, patientName: e.target.value })}
              placeholder="Enter student / candidate name"
            />
          </div>
          <div className="portal-form-group">
            <label>Phone / WhatsApp</label>
            <input
              type="tel"
              value={takerForm.patientPhone}
              onChange={(e) => setTakerForm({ ...takerForm, patientPhone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </div>
          <div className="portal-form-group">
            <label>Age (Years)</label>
            <input
              type="number"
              min={6}
              max={90}
              value={takerForm.age}
              onChange={(e) => {
                setTakerForm({ ...takerForm, age: e.target.value });
                if (e.target.value) setSelectedEdition(inferEditionFromAge(e.target.value));
              }}
              placeholder="Auto-picks edition"
            />
          </div>
          <div className="portal-form-group">
            <label>Respondent</label>
            <select
              value={takerForm.respondent}
              onChange={(e) => setTakerForm({ ...takerForm, respondent: e.target.value })}
            >
              <option value="Self">Self (Student / Client)</option>
              <option value="Parent / Guardian">Parent / Guardian Observation</option>
              <option value="Teacher / Counsellor">Teacher / Counsellor</option>
            </select>
          </div>
        </div>

        <div className="portal-form-group" style={{ marginBottom: 16 }}>
          <label>Purpose / Referral Question (Optional — e.g. Stream choice after 10th, Career switch)</label>
          <input
            type="text"
            value={takerForm.referralPurpose}
            onChange={(e) => setTakerForm({ ...takerForm, referralPurpose: e.target.value })}
            placeholder="What decision are you exploring?"
          />
        </div>

        {/* 5 Age Editions Selector */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
          {editions.map((ed) => {
            const active = selectedEdition === ed.key;
            return (
              <button
                key={ed.key}
                type="button"
                onClick={() => setSelectedEdition(ed.key)}
                style={{
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 12,
                  border: active ? "2px solid var(--primary)" : "1.5px solid var(--border)",
                  background: active ? "var(--primary-light)" : "#fff",
                  cursor: "pointer",
                  transition: "var(--transition)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ color: active ? "var(--primary-dark)" : "var(--dark)", fontSize: "0.94rem" }}>
                    {ed.name}
                  </strong>
                  <span className={`portal-badge ${active ? "primary" : "secondary"}`} style={{ fontSize: "0.72rem" }}>
                    {ed.ageRange}
                  </span>
                </div>
                <div style={{ fontSize: "0.76rem", color: "var(--light)", marginTop: 4 }}>
                  {ed.focus} {ed.approxTime ? `• ${ed.approxTime}` : ""}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Battery CTA */}
      <div
        className="info-card"
        style={{
          marginBottom: 26,
          padding: "20px 24px",
          background: "linear-gradient(135deg, #f4fbff, #fdf6fb)",
          borderLeft: "5px solid var(--secondary)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16
        }}
      >
        <div>
          <h3 style={{ margin: "0 0 4px" }}>
            Complete {accessibleBatteryModules.length}-Domain KCCPA™ Battery ({editions.find((e) => e.key === selectedEdition)?.name || selectedEdition})
          </h3>
          <p style={{ margin: 0, color: "var(--light)", fontSize: "0.9rem" }}>
            Take all {accessibleBatteryModules.length} self-report domains ({totalSampleQuestionsInEdition} active items) to generate
            your RIASEC Code, 13 Career Cluster Compatibility Index &amp; Integrated Profile.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn portal-btn-plum"
          disabled={accessibleBatteryModules.length === 0 || totalSampleQuestionsInEdition === 0}
          onClick={() =>
            startAssessment({
              moduleIds: accessibleBatteryModules.map((m) => m.moduleId),
              mode: "battery"
            })
          }
        >
          <i className="fa-solid fa-play" /> Start Full Battery ({totalSampleQuestionsInEdition} Qs)
        </button>
      </div>

      {/* 8 Modules Grid */}
      {loading ? (
        <p style={{ textAlign: "center", color: "var(--light)" }}>Loading KCCPA assessment modules...</p>
      ) : (
        <div className="tests-grid">
          {editionModules.map((mod) => {
            const access = canAccessModule(mod);
            const activeCount = mod.questionCounts?.byEdition?.[selectedEdition] || 0;

            return (
              <div
                key={mod.moduleId}
                className="test-card"
                style={{ borderTopColor: mod.color || "var(--primary)" }}
              >
                <div>
                  <div className="test-card-meta">
                    <span className="portal-badge primary" style={{ background: `${mod.color}18`, color: mod.color }}>
                      <i className={`fa-solid ${mod.icon}`} /> Module {mod.order}
                    </span>
                    <span className="test-duration">
                      <i className="fa-regular fa-clock" /> {mod.durationMinutes} min • {activeCount} active Qs
                    </span>
                  </div>

                  <h3 className="test-card-title">
                    {language === "mr" && mod.titleMr ? mod.titleMr : mod.title}
                  </h3>
                  <div className="test-card-subtitle">
                    {language === "both" && mod.titleMr ? `${mod.titleMr} • ` : ""}
                    {mod.subtitle}
                  </div>
                  <p className="test-card-desc">
                    {language === "mr" && mod.descriptionMr ? mod.descriptionMr : mod.description}
                  </p>

                  <ul className="test-card-highlights">
                    {(mod.subtests || []).slice(0, 4).map((st) => (
                      <li key={st.key}>
                        <i className="fa-solid fa-circle-check" /> {st.name} ({st.blueprintCount} blueprint)
                      </li>
                    ))}
                    {(mod.subtests || []).length > 4 && (
                      <li style={{ color: "var(--light)" }}>
                        <i className="fa-solid fa-plus" /> +{(mod.subtests || []).length - 4} more subtests
                      </li>
                    )}
                  </ul>
                </div>

                <div>
                  {access.allowed ? (
                    <button
                      type="button"
                      className="portal-btn portal-btn-primary"
                      style={{ width: "100%" }}
                      disabled={activeCount === 0}
                      onClick={() => startAssessment({ moduleIds: [mod.moduleId], mode: "single" })}
                    >
                      <i className="fa-solid fa-pen-to-square" />{" "}
                      {activeCount > 0 ? `Start Module (${activeCount} Qs)` : "No Questions Yet"}
                    </button>
                  ) : (
                    <div style={{ textAlign: "center" }}>
                      <div className="portal-badge warning" style={{ marginBottom: 8, display: "inline-block" }}>
                        <i className="fa-solid fa-lock" /> {access.reason}
                      </div>
                      {!patient ? (
                        <Link to="/patient-portal" className="portal-btn portal-btn-secondary" style={{ width: "100%" }}>
                          Login to Patient Portal
                        </Link>
                      ) : (
                        <Link to="/appointment" className="portal-btn portal-btn-secondary" style={{ width: "100%" }}>
                          Request Doctor Unlock
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {completedReport && (
        <KccpaReportModal
          submission={completedReport}
          onClose={() => setCompletedReport(null)}
          isDoctor={false}
          showToast={showToast}
        />
      )}
    </div>
  );
}
