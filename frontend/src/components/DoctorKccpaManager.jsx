import React, { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import KccpaReportModal from "./KccpaReportModal";

const DEFAULT_LIKERT_OPTS = [
  { text: "Not at all true of me", textMr: "माझ्याबद्दल अजिबात खरे नाही", score: 1 },
  { text: "A little true", textMr: "थोडेसे खरे", score: 2 },
  { text: "Sometimes true", textMr: "कधीकधी खरे", score: 3 },
  { text: "Mostly true", textMr: "बऱ्याच अंशी खरे", score: 4 },
  { text: "Very true of me", textMr: "माझ्याबद्दल पूर्णपणे खरे", score: 5 }
];

const DEFAULT_MCQ_OPTS = [
  { text: "", textMr: "", score: 1 },
  { text: "", textMr: "", score: 0 },
  { text: "", textMr: "", score: 0 },
  { text: "", textMr: "", score: 0 }
];

function parseCsvText(csvText) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    const next = csvText[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const rec = {};
    headers.forEach((h, idx) => {
      rec[h] = (cols[idx] || "").trim();
    });

    const scoresList = rec.scores ? rec.scores.split("|").map((n) => Number(n.trim())) : [];
    const options = [];
    for (let k = 1; k <= 5; k++) {
      const txt = rec[`option${k}`];
      const txtMr = rec[`option${k}Mr`] || "";
      if (txt) {
        options.push({
          text: txt,
          textMr: txtMr,
          score: scoresList[k - 1] !== undefined && !isNaN(scoresList[k - 1]) ? scoresList[k - 1] : k
        });
      }
    }

    return {
      moduleId: rec.moduleId,
      edition: rec.edition,
      subtestKey: rec.subtestKey,
      questionType: rec.questionType || "likert",
      prompt: rec.prompt,
      promptMr: rec.promptMr || "",
      options,
      correctOptionIndex: rec.correctOptionIndex !== "" && rec.correctOptionIndex !== undefined ? Number(rec.correctOptionIndex) : null,
      reverseScored: rec.reverseScored === "true" || rec.reverseScored === "1",
      explanation: rec.explanation || ""
    };
  });
}

export default function DoctorKccpaManager({ showToast, patientsDir = [] }) {
  const [subTab, setSubTab] = useState("modules"); // modules | questions | bulk | submissions
  const [editions, setEditions] = useState([]);
  const [modules, setModules] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters for question bank
  const [filterModule, setFilterModule] = useState("all");
  const [filterEdition, setFilterEdition] = useState("all");
  const [filterSubtest, setFilterSubtest] = useState("all");
  const [qSearch, setQSearch] = useState("");

  // Question editor modal
  const [editingQuestion, setEditingQuestion] = useState(null); // null = closed, {} = new, doc = edit
  const [qForm, setQForm] = useState({
    moduleId: "aptitude",
    edition: "career",
    subtestKey: "verbal_reasoning",
    questionType: "mcq",
    prompt: "",
    promptMr: "",
    options: DEFAULT_MCQ_OPTS,
    correctOptionIndex: 0,
    reverseScored: false,
    explanation: "",
    isActive: true
  });

  // Bulk upload state
  const [bulkRawText, setBulkRawText] = useState("");
  const [bulkPreview, setBulkPreview] = useState([]);
  const [bulkUploading, setBulkUploading] = useState(false);

  // Assignment form state
  const [assignForm, setAssignForm] = useState({
    patientKey: "",
    edition: "career",
    language: "both",
    moduleIds: [],
    doctorNote: ""
  });

  // Report viewer modal
  const [selectedReport, setSelectedReport] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, subRes, asgRes] = await Promise.allSettled([
        api.getKccpaConfig(true),
        api.getKccpaSubmissions(),
        api.getKccpaAssignments()
      ]);
      if (cfgRes.status === "fulfilled") {
        setEditions(cfgRes.value.editions || []);
        setModules(cfgRes.value.modules || []);
      }
      if (subRes.status === "fulfilled") setSubmissions(subRes.value || []);
      if (asgRes.status === "fulfilled") setAssignments(asgRes.value || []);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    try {
      const qs = await api.getKccpaQuestions({
        includeInactive: "true",
        moduleId: filterModule,
        edition: filterEdition,
        subtestKey: filterSubtest,
        q: qSearch
      });
      setQuestions(qs || []);
    } catch (err) {
      showToast(err.message || "Failed to load questions", "error");
    }
  }, [filterModule, filterEdition, filterSubtest, qSearch, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (subTab === "questions") {
      loadQuestions();
    }
  }, [subTab, loadQuestions]);

  // Module settings update
  const handleModulePatch = async (mod, patch) => {
    try {
      await api.updateKccpaModule(mod.moduleId, patch);
      showToast(`Updated "${mod.title}" settings`, "success");
      loadAll();
    } catch (err) {
      showToast(err.message || "Failed to update module", "error");
    }
  };

  const toggleModuleEdition = (mod, editionKey) => {
    const current = mod.enabledEditions || [];
    const next = current.includes(editionKey)
      ? current.filter((e) => e !== editionKey)
      : [...current, editionKey];
    handleModulePatch(mod, { enabledEditions: next });
  };

  // Open Question Modal
  const openNewQuestionModal = () => {
    const defaultMod = filterModule !== "all" ? filterModule : "aptitude";
    const modObj = modules.find((m) => m.moduleId === defaultMod);
    const defaultSub = modObj?.subtests?.[0]?.key || "verbal_reasoning";
    const defaultType = modObj?.questionFormat === "mcq" ? "mcq" : "likert";
    setEditingQuestion({ isNew: true });
    setQForm({
      moduleId: defaultMod,
      edition: filterEdition !== "all" ? filterEdition : "career",
      subtestKey: filterSubtest !== "all" ? filterSubtest : defaultSub,
      questionType: defaultType,
      prompt: "",
      promptMr: "",
      options: defaultType === "mcq" ? JSON.parse(JSON.stringify(DEFAULT_MCQ_OPTS)) : JSON.parse(JSON.stringify(DEFAULT_LIKERT_OPTS)),
      correctOptionIndex: 0,
      reverseScored: false,
      explanation: "",
      isActive: true
    });
  };

  const openEditQuestionModal = (q) => {
    setEditingQuestion(q);
    setQForm({
      moduleId: q.moduleId,
      edition: q.edition,
      subtestKey: q.subtestKey,
      questionType: q.questionType || "likert",
      prompt: q.prompt || "",
      promptMr: q.promptMr || "",
      options: (q.options || []).map((o) => ({ ...o })),
      correctOptionIndex: q.correctOptionIndex ?? 0,
      reverseScored: Boolean(q.reverseScored),
      explanation: q.explanation || "",
      isActive: q.isActive !== false
    });
  };

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    try {
      if (editingQuestion?.isNew) {
        await api.addKccpaQuestion(qForm);
        showToast("New KCCPA question added!", "success");
      } else {
        await api.updateKccpaQuestion(editingQuestion.id || editingQuestion._id, qForm);
        showToast("Question updated!", "success");
      }
      setEditingQuestion(null);
      loadQuestions();
      loadAll();
    } catch (err) {
      showToast(err.message || "Failed to save question", "error");
    }
  };

  const handleRestoreSamples = async () => {
    try {
      const res = await api.restoreKccpaSamples();
      const dedupMsg = res.removedDuplicates ? ` & cleaned ${res.removedDuplicates} duplicate(s)` : "";
      showToast(`Restored ${res.restoredCount} missing sample question(s)${dedupMsg}.`, "success");
      loadQuestions();
      loadAll();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  // Bulk Upload handlers
  const handleParseBulk = (raw) => {
    const trimmed = (raw || "").trim();
    if (!trimmed) {
      setBulkPreview([]);
      return;
    }
    try {
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        const parsed = JSON.parse(trimmed);
        const arr = Array.isArray(parsed) ? parsed : parsed.questions || [];
        setBulkPreview(arr);
      } else {
        const arr = parseCsvText(trimmed);
        setBulkPreview(arr);
      }
    } catch (err) {
      showToast("Could not parse CSV/JSON: " + err.message, "error");
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const txt = String(ev.target?.result || "");
      setBulkRawText(txt);
      handleParseBulk(txt);
    };
    reader.readAsText(file);
  };

  const handleDownloadCsvTemplate = () => {
    const header =
      "moduleId,edition,subtestKey,questionType,prompt,promptMr,option1,option1Mr,option2,option2Mr,option3,option3Mr,option4,option4Mr,option5,option5Mr,correctOptionIndex,scores,explanation";
    const row1 =
      'aptitude,career,numerical_reasoning,mcq,"What is 15% of 200?","200 चे 15% किती?","25","25","30","30","35","35","40","40","","",1,"0|1|0|0","15% of 200 = 30"';
    const row2 =
      'interest,career,investigative,likert,"I enjoy analyzing scientific lab findings.","मला वैज्ञानिक निष्कर्षांचे विश्लेषण करायला आवडते.","Strongly Dislike","अजिबात आवडत नाही","Dislike","आवडत नाही","Neutral","तटस्थ","Like","आवडते","Strongly Like","खूप आवडते","","1|2|3|4|5",""';
    const blob = new Blob([[header, row1, row2].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kccpa_questions_template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkSubmit = async () => {
    if (bulkPreview.length === 0) {
      showToast("Parse valid questions before importing.", "error");
      return;
    }
    setBulkUploading(true);
    try {
      const res = await api.bulkUploadKccpaQuestions(bulkPreview);
      showToast(`Imported ${res.createdCount} question(s)! (${res.skippedCount} skipped)`, "success");
      setBulkRawText("");
      setBulkPreview([]);
      loadAll();
      setSubTab("questions");
    } catch (err) {
      showToast(err.message || "Bulk upload failed", "error");
    } finally {
      setBulkUploading(false);
    }
  };

  // Patient assignment builder
  const flatPatientsList = useMemo(() => {
    const rows = [];
    patientsDir.forEach((p) => {
      rows.push({
        key: p.patientId,
        patientId: p.patientId,
        name: p.name,
        email: p.email || "",
        phone: p.phone || "",
        label: `#${p.patientId} — ${p.name} (${p.phone})`
      });
      (p.familyMembers || []).forEach((m) => {
        rows.push({
          key: m.patientId,
          patientId: m.patientId,
          name: m.name,
          email: p.email || "",
          phone: p.phone || "",
          label: `#${m.patientId} — ${m.name} (${m.relation} of ${p.name})`
        });
      });
    });
    return rows;
  }, [patientsDir]);

  const handleAssignTest = async (e) => {
    e.preventDefault();
    const chosen = flatPatientsList.find((p) => p.key === assignForm.patientKey);
    if (!chosen) {
      showToast("Please select a patient to assign the assessment.", "error");
      return;
    }
    try {
      await api.createKccpaAssignment({
        patientId: chosen.patientId,
        patientName: chosen.name,
        patientEmail: chosen.email,
        patientPhone: chosen.phone,
        edition: assignForm.edition,
        language: assignForm.language,
        moduleIds: assignForm.moduleIds,
        doctorNote: assignForm.doctorNote
      });
      showToast(`Assigned KCCPA (${assignForm.edition}) to ${chosen.name}!`, "success");
      setAssignForm({ patientKey: "", edition: "career", language: "both", moduleIds: [], doctorNote: "" });
      loadAll();
    } catch (err) {
      showToast(err.message || "Assignment failed", "error");
    }
  };

  const activeModalMod = modules.find((m) => m.moduleId === qForm.moduleId);
  const filterModObj = modules.find((m) => m.moduleId === filterModule);

  return (
    <div>
      {/* Sub-navigation inside Doctor Portal KCCPA Manager */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 18
        }}
      >
        <div>
          <h4 style={{ margin: 0 }}>
            <i className="fa-solid fa-brain" style={{ color: "var(--primary)" }} /> KCCPA Assessment Management Center
          </h4>
          <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--light)" }}>
            Configure all 8 modules &amp; 5 age editions, edit/upload bilingual questions, assign tests to patients, and review reports.
          </p>
        </div>
        <div className="portal-filter-pills">
          <button
            type="button"
            className={`portal-filter-pill ${subTab === "modules" ? "active" : ""}`}
            onClick={() => setSubTab("modules")}
          >
            <i className="fa-solid fa-sliders" /> Modules &amp; Access ({modules.length})
          </button>
          <button
            type="button"
            className={`portal-filter-pill ${subTab === "questions" ? "active" : ""}`}
            onClick={() => setSubTab("questions")}
          >
            <i className="fa-solid fa-list-check" /> Question Bank &amp; Editor
          </button>
          <button
            type="button"
            className={`portal-filter-pill ${subTab === "bulk" ? "active" : ""}`}
            onClick={() => setSubTab("bulk")}
          >
            <i className="fa-solid fa-file-arrow-up" /> Bulk Upload (CSV/JSON)
          </button>
          <button
            type="button"
            className={`portal-filter-pill ${subTab === "submissions" ? "active" : ""}`}
            onClick={() => setSubTab("submissions")}
          >
            <i className="fa-solid fa-file-medical" /> Assignments &amp; Reports ({submissions.length})
          </button>
        </div>
      </div>

      {loading && <p style={{ color: "var(--light)" }}>Loading KCCPA configuration...</p>}

      {/* SUBTAB 1: MODULES & EDITIONS CONTROL */}
      {subTab === "modules" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {modules.map((mod) => (
            <div key={mod.moduleId} className="info-card" style={{ padding: 18, borderLeft: `5px solid ${mod.color || "var(--primary)"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                <div style={{ flex: "1 1 320px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <strong style={{ fontSize: "1.05rem" }}>
                      {mod.order}. {mod.title}
                    </strong>
                    <span className={`portal-badge ${mod.isActive ? "success" : "danger"}`}>
                      {mod.isActive ? "Enabled" : "Disabled"}
                    </span>
                    <span className="portal-badge primary">
                      Active Qs: {mod.questionCounts?.activeTotal || 0} (Blueprint: {mod.blueprintTotalQuestions})
                    </span>
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--light)", marginTop: 4 }}>
                    {mod.titleMr} • {mod.subtitle}
                  </div>

                  {/* Per-edition count pills */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                    {editions.map((ed) => {
                      const isEnabled = (mod.enabledEditions || []).includes(ed.key);
                      const count = mod.questionCounts?.byEdition?.[ed.key] || 0;
                      return (
                        <button
                          key={ed.key}
                          type="button"
                          onClick={() => toggleModuleEdition(mod, ed.key)}
                          title="Click to enable/disable this edition for this module"
                          style={{
                            padding: "4px 10px",
                            borderRadius: 16,
                            border: isEnabled ? "1.5px solid var(--primary)" : "1px dashed var(--border)",
                            background: isEnabled ? "var(--primary-light)" : "#f8f9fa",
                            color: isEnabled ? "var(--primary-dark)" : "var(--light)",
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            cursor: "pointer"
                          }}
                        >
                          {isEnabled ? "✓ " : "✕ "}
                          {ed.name.replace("KCCPA ", "")} ({count} Qs)
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Controls */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  <select
                    value={mod.accessMode || "public"}
                    onChange={(e) => handleModulePatch(mod, { accessMode: e.target.value })}
                    style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid var(--border)", fontSize: "0.84rem" }}
                    title="Who can access this test module"
                  >
                    <option value="public">Access: Public (Open)</option>
                    <option value="patient_login">Access: Patient Login Only</option>
                    <option value="doctor_assigned">Access: Doctor Assigned Only</option>
                  </select>

                  <button
                    type="button"
                    className="portal-btn portal-btn-secondary"
                    style={{ padding: "6px 12px", fontSize: "0.82rem" }}
                    onClick={() => {
                      setFilterModule(mod.moduleId);
                      setSubTab("questions");
                    }}
                  >
                    <i className="fa-solid fa-pen" /> Edit Questions
                  </button>

                  <button
                    type="button"
                    className={`portal-btn ${mod.isActive ? "portal-btn-danger" : "portal-btn-primary"}`}
                    style={{ padding: "6px 12px", fontSize: "0.82rem" }}
                    onClick={() => handleModulePatch(mod, { isActive: !mod.isActive })}
                  >
                    {mod.isActive ? "Disable" : "Enable"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 2: QUESTION BANK & EDITOR */}
      {subTab === "questions" && (
        <div>
          <div className="portal-toolbar" style={{ flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: 1 }}>
              <select
                value={filterModule}
                onChange={(e) => {
                  setFilterModule(e.target.value);
                  setFilterSubtest("all");
                }}
                style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--border)" }}
              >
                <option value="all">All 8 Modules</option>
                {modules.map((m) => (
                  <option key={m.moduleId} value={m.moduleId}>
                    {m.order}. {m.title}
                  </option>
                ))}
              </select>

              <select
                value={filterEdition}
                onChange={(e) => setFilterEdition(e.target.value)}
                style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--border)" }}
              >
                <option value="all">All 5 Age Editions</option>
                {editions.map((ed) => (
                  <option key={ed.key} value={ed.key}>
                    {ed.name} ({ed.ageRange})
                  </option>
                ))}
              </select>

              <select
                value={filterSubtest}
                onChange={(e) => setFilterSubtest(e.target.value)}
                style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--border)" }}
              >
                <option value="all">All Subtests</option>
                {(filterModObj?.subtests || []).map((st) => (
                  <option key={st.key} value={st.key}>
                    {st.name}
                  </option>
                ))}
              </select>

              <div className="portal-search-box" style={{ minWidth: 200 }}>
                <i className="fa-solid fa-magnifying-glass" style={{ color: "var(--light)" }} />
                <input
                  type="text"
                  value={qSearch}
                  onChange={(e) => setQSearch(e.target.value)}
                  placeholder="Search prompt or subtest..."
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="portal-btn portal-btn-secondary" onClick={handleRestoreSamples}>
                <i className="fa-solid fa-rotate-left" /> Restore Samples
              </button>
              <button type="button" className="portal-btn portal-btn-primary" onClick={openNewQuestionModal}>
                <i className="fa-solid fa-plus" /> Add Question
              </button>
            </div>
          </div>

          <div style={{ fontSize: "0.84rem", color: "var(--light)", marginBottom: 8 }}>
            Showing <strong>{questions.length}</strong> question(s)
          </div>

          <div className="portal-table-wrap">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Module / Edition</th>
                  <th>Subtest</th>
                  <th>Question (English &amp; मराठी)</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: 28 }}>
                      No questions match these filters.
                    </td>
                  </tr>
                ) : (
                  questions.map((q) => (
                    <tr key={q.id || q._id}>
                      <td>
                        <strong style={{ textTransform: "capitalize" }}>{q.moduleId}</strong>
                        <div style={{ fontSize: "0.78rem", color: "var(--secondary)", fontWeight: 700 }}>
                          {q.edition?.toUpperCase()}
                        </div>
                      </td>
                      <td>
                        <span className="portal-badge primary" style={{ fontSize: "0.74rem" }}>
                          {q.subtestKey}
                        </span>
                      </td>
                      <td style={{ maxWidth: 420 }}>
                        <div style={{ fontWeight: 600 }}>{q.prompt}</div>
                        {q.promptMr && <div style={{ fontSize: "0.8rem", color: "var(--light)", marginTop: 2 }}>{q.promptMr}</div>}
                        <div style={{ fontSize: "0.75rem", color: "var(--primary)", marginTop: 3 }}>
                          {(q.options || []).length} options
                          {q.questionType === "mcq" && q.correctOptionIndex !== null
                            ? ` • Answer: ${String.fromCharCode(65 + Number(q.correctOptionIndex))}`
                            : ""}
                          {q.reverseScored ? " • [R] Reverse-Scored" : ""}
                        </div>
                      </td>
                      <td>
                        <span className="portal-badge secondary">{(q.questionType || "likert").toUpperCase()}</span>
                      </td>
                      <td>
                        <span className={`portal-badge ${q.isActive !== false ? "success" : "warning"}`}>
                          {q.isActive !== false ? "Active" : "Paused"}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="table-btn"
                            title="Edit Question"
                            onClick={() => openEditQuestionModal(q)}
                          >
                            <i className="fa-solid fa-pen" />
                          </button>
                          <button
                            type="button"
                            className="table-btn"
                            title={q.isActive !== false ? "Pause" : "Activate"}
                            onClick={async () => {
                              await api.toggleKccpaQuestion(q.id || q._id);
                              loadQuestions();
                              loadAll();
                            }}
                          >
                            <i className={`fa-solid ${q.isActive !== false ? "fa-pause" : "fa-play"}`} />
                          </button>
                          <button
                            type="button"
                            className="table-btn btn-del"
                            title="Delete Question"
                            onClick={async () => {
                              if (!window.confirm("Delete this question permanently?")) return;
                              await api.deleteKccpaQuestion(q.id || q._id);
                              loadQuestions();
                              loadAll();
                            }}
                          >
                            <i className="fa-solid fa-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: BULK UPLOAD (CSV / JSON) */}
      {subTab === "bulk" && (
        <div className="info-card" style={{ padding: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
            <div>
              <h4 style={{ margin: 0 }}>Bulk Question Uploader (CSV or JSON)</h4>
              <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--light)" }}>
                Upload dozens or hundreds of English + Marathi questions at once from Excel CSV or JSON.
              </p>
            </div>
            <button type="button" className="portal-btn portal-btn-secondary" onClick={handleDownloadCsvTemplate}>
              <i className="fa-solid fa-download" /> Download Sample CSV Template
            </button>
          </div>

          <div className="portal-form-group">
            <label>Upload .csv or .json File</label>
            <input type="file" accept=".csv,.json,.txt" onChange={handleFileUpload} />
          </div>

          <div className="portal-form-group">
            <label>Or Paste CSV / JSON Content Directly</label>
            <textarea
              rows={8}
              value={bulkRawText}
              onChange={(e) => setBulkRawText(e.target.value)}
              placeholder='Paste CSV rows (with header) or JSON array [{"moduleId":"aptitude","edition":"career","subtestKey":"verbal_reasoning","questionType":"mcq","prompt":"...","options":[...],"correctOptionIndex":0}]'
              style={{ fontFamily: "monospace", fontSize: "0.84rem" }}
            />
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" className="portal-btn portal-btn-secondary" onClick={() => handleParseBulk(bulkRawText)}>
              <i className="fa-solid fa-magnifying-glass" /> Preview &amp; Validate ({bulkPreview.length})
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-primary"
              disabled={bulkPreview.length === 0 || bulkUploading}
              onClick={handleBulkSubmit}
            >
              <i className="fa-solid fa-cloud-arrow-up" />{" "}
              {bulkUploading ? "Importing..." : `Import ${bulkPreview.length} Question(s) to MongoDB`}
            </button>
          </div>

          {bulkPreview.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <h5>Preview ({bulkPreview.length} parsed):</h5>
              <div className="portal-table-wrap" style={{ maxHeight: 280, overflowY: "auto" }}>
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Module</th>
                      <th>Edition</th>
                      <th>Subtest</th>
                      <th>Type</th>
                      <th>Prompt</th>
                      <th>Options</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkPreview.slice(0, 50).map((row, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>{row.moduleId}</td>
                        <td>{row.edition}</td>
                        <td>{row.subtestKey}</td>
                        <td>{row.questionType}</td>
                        <td>{row.prompt}</td>
                        <td>{(row.options || []).length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 4: PATIENT ASSIGNMENTS & SUBMISSIONS */}
      {subTab === "submissions" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* Assign Test to Patient */}
          <div className="info-card" style={{ padding: 20 }}>
            <h4 style={{ marginBottom: 12 }}>
              <i className="fa-solid fa-user-check" style={{ color: "var(--secondary)" }} /> Assign KCCPA Test to a Patient
            </h4>
            <form onSubmit={handleAssignTest}>
              <div className="portal-form-row">
                <div className="portal-form-group">
                  <label>Select Registered Patient / Family Member *</label>
                  <select
                    required
                    value={assignForm.patientKey}
                    onChange={(e) => setAssignForm({ ...assignForm, patientKey: e.target.value })}
                  >
                    <option value="">-- Choose Patient --</option>
                    {flatPatientsList.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="portal-form-group">
                  <label>Age Edition *</label>
                  <select
                    value={assignForm.edition}
                    onChange={(e) => setAssignForm({ ...assignForm, edition: e.target.value })}
                  >
                    {editions.map((ed) => (
                      <option key={ed.key} value={ed.key}>
                        {ed.name} ({ed.ageRange})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="portal-form-group">
                  <label>Language</label>
                  <select
                    value={assignForm.language}
                    onChange={(e) => setAssignForm({ ...assignForm, language: e.target.value })}
                  >
                    <option value="both">English + मराठी</option>
                    <option value="en">English Only</option>
                    <option value="mr">मराठी Only</option>
                  </select>
                </div>
              </div>

              <div className="portal-form-group">
                <label>Modules (Leave unchecked to assign Full 8-Module Battery)</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {modules.map((m) => {
                    const checked = assignForm.moduleIds.includes(m.moduleId);
                    return (
                      <label
                        key={m.moduleId}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "5px 10px",
                          borderRadius: 8,
                          border: "1px solid var(--border)",
                          background: checked ? "var(--primary-light)" : "#fff",
                          cursor: "pointer",
                          fontSize: "0.82rem"
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setAssignForm((prev) => ({
                              ...prev,
                              moduleIds: checked
                                ? prev.moduleIds.filter((x) => x !== m.moduleId)
                                : [...prev.moduleIds, m.moduleId]
                            }))
                          }
                        />
                        {m.title}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="portal-form-group">
                <label>Counsellor Note / Instruction for Patient</label>
                <input
                  type="text"
                  value={assignForm.doctorNote}
                  onChange={(e) => setAssignForm({ ...assignForm, doctorNote: e.target.value })}
                  placeholder="e.g., Complete before Friday counselling session"
                />
              </div>

              <button type="submit" className="portal-btn portal-btn-plum">
                <i className="fa-solid fa-paper-plane" /> Assign Assessment to Patient Portal
              </button>
            </form>

            {assignments.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <h5 style={{ marginBottom: 8 }}>Active &amp; Recent Assignments ({assignments.length})</h5>
                <div className="portal-table-wrap">
                  <table className="portal-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Edition</th>
                        <th>Scope</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.map((a) => (
                        <tr key={a.id || a._id}>
                          <td>
                            <strong>#{a.patientId}</strong> {a.patientName}
                          </td>
                          <td>{a.edition?.toUpperCase()}</td>
                          <td>{a.moduleIds?.length ? a.moduleIds.join(", ") : "Full 8-Module Battery"}</td>
                          <td>
                            <span className={`portal-badge ${a.status === "completed" ? "success" : "warning"}`}>
                              {a.status}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="table-btn btn-del"
                              onClick={async () => {
                                await api.deleteKccpaAssignment(a.id || a._id);
                                loadAll();
                              }}
                            >
                              <i className="fa-solid fa-trash" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Completed Submissions Table */}
          <div>
            <h4 style={{ marginBottom: 10 }}>Submitted Assessments &amp; Counsellor Reports ({submissions.length})</h4>
            <div className="portal-table-wrap">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Submission ID</th>
                    <th>Participant</th>
                    <th>Form / Edition</th>
                    <th>Domains</th>
                    <th>RIASEC</th>
                    <th>Score</th>
                    <th>Validity / Review</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", padding: 28 }}>
                        No KCCPA assessment submissions yet.
                      </td>
                    </tr>
                  ) : (
                    submissions.map((s) => (
                      <tr key={s.id || s._id}>
                        <td><strong>{s.submissionId}</strong></td>
                        <td>
                          <strong>{s.patientName}</strong>
                          {s.patientId ? ` (#${s.patientId})` : ""}
                          {s.patientPhone ? <div style={{ fontSize: "0.76rem", color: "var(--light)" }}>{s.patientPhone}</div> : null}
                        </td>
                        <td><span className="portal-badge primary">{s.formCode || s.edition?.toUpperCase()}</span></td>
                        <td>{(s.modulesCompleted || []).length} / 10</td>
                        <td><strong>{s.riasecCode || "—"}</strong></td>
                        <td><strong>{s.overallPercentage}%</strong></td>
                        <td>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <span className={`portal-badge ${s.validityFlags?.status === "Review Recommended" ? "warning" : "primary"}`}>
                              {s.validityFlags?.status || "Valid"}
                            </span>
                            <span className={`portal-badge ${s.reviewedByDoctor ? "success" : "warning"}`}>
                              {s.reviewedByDoctor ? "Reviewed" : "Pending"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="portal-btn portal-btn-primary"
                              style={{ padding: "5px 10px", fontSize: "0.78rem" }}
                              onClick={() => setSelectedReport(s)}
                            >
                              <i className="fa-solid fa-file-medical" /> Report &amp; Notes
                            </button>
                            <button
                              type="button"
                              className="table-btn btn-del"
                              onClick={async () => {
                                if (!window.confirm("Delete this assessment submission?")) return;
                                await api.deleteKccpaSubmission(s.id || s._id);
                                loadAll();
                              }}
                            >
                              <i className="fa-solid fa-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT QUESTION MODAL */}
      {editingQuestion && (
        <div className="portal-modal-backdrop" onClick={() => setEditingQuestion(null)}>
          <div
            className="portal-modal"
            style={{ maxWidth: 720, width: "95%", maxHeight: "90vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="portal-modal-header">
              <h3>
                <i className="fa-solid fa-pen-to-square" style={{ color: "var(--primary)" }} />{" "}
                {editingQuestion.isNew ? "Add New KCCPA Question" : "Edit KCCPA Question"}
              </h3>
              <button type="button" className="portal-modal-close" onClick={() => setEditingQuestion(null)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleSaveQuestion}>
              <div className="portal-modal-body">
                <div className="portal-form-row">
                  <div className="portal-form-group">
                    <label>Module *</label>
                    <select
                      value={qForm.moduleId}
                      onChange={(e) => {
                        const mId = e.target.value;
                        const mObj = modules.find((m) => m.moduleId === mId);
                        setQForm((prev) => ({
                          ...prev,
                          moduleId: mId,
                          subtestKey: mObj?.subtests?.[0]?.key || prev.subtestKey
                        }));
                      }}
                    >
                      {modules.map((m) => (
                        <option key={m.moduleId} value={m.moduleId}>
                          {m.order}. {m.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="portal-form-group">
                    <label>Age Edition *</label>
                    <select
                      value={qForm.edition}
                      onChange={(e) => setQForm({ ...qForm, edition: e.target.value })}
                    >
                      {editions.map((ed) => (
                        <option key={ed.key} value={ed.key}>
                          {ed.name} ({ed.ageRange})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="portal-form-row">
                  <div className="portal-form-group">
                    <label>Subtest *</label>
                    <select
                      value={qForm.subtestKey}
                      onChange={(e) => setQForm({ ...qForm, subtestKey: e.target.value })}
                    >
                      {(activeModalMod?.subtests || []).map((st) => (
                        <option key={st.key} value={st.key}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="portal-form-group">
                    <label>Question Format *</label>
                    <select
                      value={qForm.questionType}
                      onChange={(e) => {
                        const qt = e.target.value;
                        setQForm((prev) => ({
                          ...prev,
                          questionType: qt,
                          options:
                            qt === "likert" && prev.options.length !== 5
                              ? JSON.parse(JSON.stringify(DEFAULT_LIKERT_OPTS))
                              : qt === "mcq" && prev.options.length > 4
                              ? prev.options.slice(0, 4)
                              : prev.options
                        }));
                      }}
                    >
                      <option value="mcq">Objective MCQ (Single Correct Answer)</option>
                      <option value="likert">Likert Scale (1–5 Rating)</option>
                      <option value="sjt">Situational Judgement (Weighted Options)</option>
                    </select>
                  </div>
                </div>

                <div className="portal-form-group">
                  <label>Question Prompt (English) *</label>
                  <textarea
                    rows={2}
                    required
                    value={qForm.prompt}
                    onChange={(e) => setQForm({ ...qForm, prompt: e.target.value })}
                    placeholder="Enter question text in English..."
                  />
                </div>

                <div className="portal-form-group">
                  <label>Question Prompt (मराठी - Optional)</label>
                  <textarea
                    rows={2}
                    value={qForm.promptMr}
                    onChange={(e) => setQForm({ ...qForm, promptMr: e.target.value })}
                    placeholder="मराठी भाषेत प्रश्न लिहा..."
                  />
                </div>

                {/* Options Editor */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <label style={{ fontWeight: 700, fontSize: "0.88rem" }}>
                      Options ({qForm.questionType === "mcq" ? "Select Correct Answer" : "Assign Score Weights"})
                    </label>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="portal-btn portal-btn-secondary"
                        style={{ padding: "3px 8px", fontSize: "0.75rem" }}
                        onClick={() =>
                          setQForm((prev) => ({
                            ...prev,
                            options: [...prev.options, { text: "", textMr: "", score: prev.options.length + 1 }]
                          }))
                        }
                      >
                        + Add Option
                      </button>
                      <button
                        type="button"
                        className="portal-btn portal-btn-secondary"
                        style={{ padding: "3px 8px", fontSize: "0.75rem" }}
                        onClick={() =>
                          setQForm((prev) => ({
                            ...prev,
                            questionType: "likert",
                            options: JSON.parse(JSON.stringify(DEFAULT_LIKERT_OPTS))
                          }))
                        }
                      >
                        Fill 5-Pt Likert
                      </button>
                    </div>
                  </div>

                  {qForm.options.map((opt, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: qForm.questionType === "mcq" ? "32px 1fr 1fr 34px" : "1fr 1fr 70px 34px",
                        gap: 8,
                        alignItems: "center",
                        marginBottom: 8
                      }}
                    >
                      {qForm.questionType === "mcq" && (
                        <input
                          type="radio"
                          name="correctOpt"
                          checked={Number(qForm.correctOptionIndex) === idx}
                          onChange={() => setQForm({ ...qForm, correctOptionIndex: idx })}
                          title="Mark as correct option"
                        />
                      )}
                      <input
                        type="text"
                        required
                        value={opt.text}
                        onChange={(e) => {
                          const next = [...qForm.options];
                          next[idx] = { ...next[idx], text: e.target.value };
                          setQForm({ ...qForm, options: next });
                        }}
                        placeholder={`Option ${idx + 1} (English)`}
                        style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--border)" }}
                      />
                      <input
                        type="text"
                        value={opt.textMr || ""}
                        onChange={(e) => {
                          const next = [...qForm.options];
                          next[idx] = { ...next[idx], textMr: e.target.value };
                          setQForm({ ...qForm, options: next });
                        }}
                        placeholder={`पर्याय ${idx + 1} (मराठी)`}
                        style={{ padding: "7px 10px", borderRadius: 8, border: "1px solid var(--border)" }}
                      />
                      {qForm.questionType !== "mcq" && (
                        <input
                          type="number"
                          value={opt.score ?? idx + 1}
                          onChange={(e) => {
                            const next = [...qForm.options];
                            next[idx] = { ...next[idx], score: Number(e.target.value) };
                            setQForm({ ...qForm, options: next });
                          }}
                          title="Score weight"
                          style={{ padding: "7px 8px", borderRadius: 8, border: "1px solid var(--border)" }}
                        />
                      )}
                      <button
                        type="button"
                        className="table-btn btn-del"
                        disabled={qForm.options.length <= 2}
                        onClick={() => {
                          const next = qForm.options.filter((_, i) => i !== idx);
                          setQForm({ ...qForm, options: next, correctOptionIndex: 0 });
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>

                {qForm.questionType !== "mcq" && (
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem", marginBottom: 12 }}>
                    <input
                      type="checkbox"
                      checked={qForm.reverseScored}
                      onChange={(e) => setQForm({ ...qForm, reverseScored: e.target.checked })}
                    />
                    Reverse-scored item (e.g., negatively worded personality statement)
                  </label>
                )}

                <div className="portal-form-group">
                  <label>Explanation / Scoring Note (Optional)</label>
                  <input
                    type="text"
                    value={qForm.explanation}
                    onChange={(e) => setQForm({ ...qForm, explanation: e.target.value })}
                    placeholder="Optional answer explanation or scoring note"
                  />
                </div>
              </div>
              <div className="portal-modal-footer">
                <button type="button" className="portal-btn portal-btn-secondary" onClick={() => setEditingQuestion(null)}>
                  Cancel
                </button>
                <button type="submit" className="portal-btn portal-btn-primary">
                  <i className="fa-solid fa-floppy-disk" /> Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReport && (
        <KccpaReportModal
          submission={selectedReport}
          onClose={() => setSelectedReport(null)}
          isDoctor={true}
          onSavedNotes={() => loadAll()}
          showToast={showToast}
        />
      )}
    </div>
  );
}
