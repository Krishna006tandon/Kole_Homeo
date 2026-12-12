const express = require("express");
const AssessmentTest = require("../models/AssessmentTest");
const AssessmentQuestion = require("../models/AssessmentQuestion");
const AssessmentSubmission = require("../models/AssessmentSubmission");
const AssessmentAssignment = require("../models/AssessmentAssignment");
const { KCCPA_EDITIONS, KCCPA_MODULES, DEFAULT_SAMPLE_QUESTIONS } = require("../kccpaSeed");

const router = express.Router();

const RIASEC_LETTER = {
  realistic: "R",
  investigative: "I",
  artistic: "A",
  social: "S",
  enterprising: "E",
  conventional: "C"
};

const RIASEC_CAREERS = {
  R: ["Engineering & Robotics", "Architecture & Civil Design", "Physiotherapy & Sports Science", "Aviation / Technical Operations"],
  I: ["Medicine & Homoeopathy / Research", "Data Science & AI", "Biotechnology & Life Sciences", "Psychology & Clinical Research"],
  A: ["UX/UI & Product Design", "Architecture & Interior Design", "Media, Content & Journalism", "Fine Arts & Performing Arts"],
  S: ["Clinical Psychology & Counselling", "Teaching & EdTech Mentoring", "Healthcare & Nursing", "Social Work & HR People Partnering"],
  E: ["Business Management & Entrepreneurship", "Law & Corporate Strategy", "Marketing & Brand Leadership", "Healthcare Administration"],
  C: ["Chartered Accountancy & Finance", "Operations & Supply Chain", "Quality Assurance & Compliance", "Banking & Financial Analytics"]
};

const STRENGTH_CATEGORIES = [
  "Analytical",
  "Creative",
  "Practical",
  "Leadership",
  "Communication",
  "Interpersonal",
  "Organisational",
  "Academic"
];

function computeCareerSuggestions({ edition, riasecCode, strengthsProfile }) {
  const suggestions = new Set();
  if (riasecCode) {
    for (const ch of riasecCode.slice(0, 2)) {
      (RIASEC_CAREERS[ch] || []).slice(0, 2).forEach((s) => suggestions.add(s));
    }
  }

  const sortedStrengths = Object.entries(strengthsProfile || {})
    .filter(([, val]) => typeof val === "number" && val > 0)
    .sort((a, b) => b[1] - a[1]);

  if (sortedStrengths.length > 0) {
    const top = sortedStrengths[0][0];
    if (top === "Analytical") suggestions.add("STEM, Research, Analytics & Problem-Solving Tracks");
    if (top === "Creative") suggestions.add("Design, Media, Innovation & Creative Problem-Solving");
    if (top === "Interpersonal") suggestions.add("Counselling, Healthcare, Education & People Leadership");
    if (top === "Leadership") suggestions.add("Management, Entrepreneurship & Team Coordination");
    if (top === "Communication") suggestions.add("Law, Public Speaking, Journalism & Client Advisory");
    if (top === "Practical") suggestions.add("Applied Technology, Clinical Practice & Field Operations");
    if (top === "Organisational") suggestions.add("Finance, Project Management & Administration");
    if (top === "Academic") suggestions.add("Higher Studies, Competitive Exams & Research Fellowships");
  }

  if (edition === "junior") {
    return [
      "Encourage hands-on curiosity clubs, reading, puzzles & creative projects",
      ...Array.from(suggestions).slice(0, 3)
    ];
  }
  if (edition === "explorer") {
    return [
      "Explore school Olympiads, hobby workshops & foundational subject strengths",
      ...Array.from(suggestions).slice(0, 3)
    ];
  }
  return Array.from(suggestions).slice(0, 5);
}

// Seed KCCPA modules & sample questions if empty
async function seedKccpaIfEmpty() {
  try {
    const modCount = await AssessmentTest.countDocuments();
    if (modCount === 0) {
      await AssessmentTest.insertMany(KCCPA_MODULES);
      console.log("Seeded 8 KCCPA assessment modules into MongoDB");
    }
    const qCount = await AssessmentQuestion.countDocuments();
    if (qCount === 0) {
      await AssessmentQuestion.insertMany(DEFAULT_SAMPLE_QUESTIONS);
      console.log(`Seeded ${DEFAULT_SAMPLE_QUESTIONS.length} bilingual KCCPA sample questions into MongoDB`);
    }
  } catch (err) {
    console.warn("KCCPA seed warning:", err.message);
  }
}

// GET /api/kccpa/config — Editions, Modules & per-edition question counts
router.get("/config", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const includeInactive = req.query.includeInactive === "true";
    const filter = includeInactive ? {} : { isActive: true };
    const modules = await AssessmentTest.find(filter).sort({ order: 1 });

    // Aggregate active question counts per moduleId + edition
    const qMatch = includeInactive ? {} : { isActive: true };
    const countsAgg = await AssessmentQuestion.aggregate([
      { $match: qMatch },
      {
        $group: {
          _id: { moduleId: "$moduleId", edition: "$edition", isActive: "$isActive" },
          count: { $sum: 1 }
        }
      }
    ]);

    const countMap = {};
    countsAgg.forEach((row) => {
      const { moduleId, edition, isActive } = row._id;
      if (!countMap[moduleId]) countMap[moduleId] = { total: 0, activeTotal: 0, byEdition: {} };
      countMap[moduleId].total += row.count;
      if (isActive) {
        countMap[moduleId].activeTotal += row.count;
        countMap[moduleId].byEdition[edition] = (countMap[moduleId].byEdition[edition] || 0) + row.count;
      }
    });

    const formattedModules = modules.map((m) => {
      const doc = m.toObject();
      doc.id = doc._id.toString();
      doc.questionCounts = countMap[doc.moduleId] || { total: 0, activeTotal: 0, byEdition: {} };
      return doc;
    });

    res.json({
      editions: KCCPA_EDITIONS,
      modules: formattedModules
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/kccpa/modules/:moduleId — Doctor updates module settings
router.patch("/modules/:moduleId", async (req, res) => {
  try {
    const { moduleId } = req.params;
    const allowedFields = [
      "title",
      "titleMr",
      "subtitle",
      "subtitleMr",
      "description",
      "descriptionMr",
      "durationMinutes",
      "blueprintTotalQuestions",
      "enabledEditions",
      "accessMode",
      "fee",
      "isActive"
    ];
    const updates = { updatedAt: new Date() };
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const mod = await AssessmentTest.findOneAndUpdate({ moduleId }, updates, { new: true });
    if (!mod) return res.status(404).json({ error: "Assessment module not found" });
    res.json({ success: true, module: mod });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/kccpa/questions — Fetch questions (patient mode strips correctOptionIndex)
router.get("/questions", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const { edition, moduleId, moduleIds, subtestKey, includeInactive, q } = req.query;
    const filter = {};
    if (includeInactive !== "true") filter.isActive = true;
    if (edition && edition !== "all") filter.edition = edition;
    if (moduleId && moduleId !== "all") {
      filter.moduleId = moduleId;
    } else if (moduleIds) {
      const arr = String(moduleIds)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (arr.length > 0) filter.moduleId = { $in: arr };
    }
    if (subtestKey && subtestKey !== "all") filter.subtestKey = subtestKey;
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&"), "i");
      filter.$or = [{ prompt: regex }, { promptMr: regex }, { subtestKey: regex }];
    }

    const questions = await AssessmentQuestion.find(filter).sort({ moduleId: 1, order: 1, createdAt: 1 });
    const isDoctorView = includeInactive === "true";

    const formatted = questions.map((item) => {
      const doc = item.toObject();
      doc.id = doc._id.toString();
      if (!isDoctorView) {
        delete doc.correctOptionIndex;
        delete doc.explanation;
        doc.options = (doc.options || []).map((opt) => ({
          text: opt.text,
          textMr: opt.textMr || ""
        }));
      }
      return doc;
    });

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/questions — Doctor adds a single question
router.post("/questions", async (req, res) => {
  try {
    const {
      moduleId,
      edition,
      subtestKey,
      questionType,
      prompt,
      promptMr,
      options,
      correctOptionIndex,
      reverseScored,
      maxScore,
      explanation,
      order,
      isActive
    } = req.body;

    if (!moduleId || !edition || !subtestKey || !prompt) {
      return res.status(400).json({ error: "moduleId, edition, subtestKey, and prompt are required." });
    }
    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: "At least 2 options are required." });
    }

    const cleanOptions = options.map((o, idx) => ({
      text: String(o.text || "").trim(),
      textMr: String(o.textMr || "").trim(),
      score:
        questionType === "mcq"
          ? idx === Number(correctOptionIndex)
            ? 1
            : 0
          : Number(o.score ?? idx + 1)
    }));

    const computedMax =
      questionType === "mcq"
        ? 1
        : Math.max(...cleanOptions.map((o) => Number(o.score) || 0), Number(maxScore) || 5);

    const qDoc = new AssessmentQuestion({
      moduleId,
      edition,
      subtestKey,
      questionType: questionType || "likert",
      prompt: prompt.trim(),
      promptMr: (promptMr || "").trim(),
      options: cleanOptions,
      correctOptionIndex: questionType === "mcq" ? Number(correctOptionIndex ?? 0) : null,
      reverseScored: Boolean(reverseScored),
      maxScore: computedMax,
      explanation: (explanation || "").trim(),
      order: Number(order) || 100,
      isActive: isActive !== false
    });

    await qDoc.save();
    const out = qDoc.toObject();
    out.id = out._id.toString();
    res.status(201).json({ success: true, question: out });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/kccpa/questions/:id — Doctor updates a question
router.put("/questions/:id", async (req, res) => {
  try {
    const {
      moduleId,
      edition,
      subtestKey,
      questionType,
      prompt,
      promptMr,
      options,
      correctOptionIndex,
      reverseScored,
      explanation,
      order,
      isActive
    } = req.body;

    const qDoc = await AssessmentQuestion.findById(req.params.id);
    if (!qDoc) return res.status(404).json({ error: "Question not found" });

    if (moduleId) qDoc.moduleId = moduleId;
    if (edition) qDoc.edition = edition;
    if (subtestKey) qDoc.subtestKey = subtestKey;
    if (questionType) qDoc.questionType = questionType;
    if (prompt !== undefined) qDoc.prompt = String(prompt).trim();
    if (promptMr !== undefined) qDoc.promptMr = String(promptMr).trim();
    if (explanation !== undefined) qDoc.explanation = String(explanation).trim();
    if (reverseScored !== undefined) qDoc.reverseScored = Boolean(reverseScored);
    if (order !== undefined) qDoc.order = Number(order) || 1;
    if (isActive !== undefined) qDoc.isActive = Boolean(isActive);

    if (Array.isArray(options) && options.length >= 2) {
      const effectiveType = questionType || qDoc.questionType;
      const effCorrectIdx = correctOptionIndex !== undefined ? Number(correctOptionIndex) : Number(qDoc.correctOptionIndex ?? 0);
      qDoc.options = options.map((o, idx) => ({
        text: String(o.text || "").trim(),
        textMr: String(o.textMr || "").trim(),
        score: effectiveType === "mcq" ? (idx === effCorrectIdx ? 1 : 0) : Number(o.score ?? idx + 1)
      }));
      qDoc.correctOptionIndex = effectiveType === "mcq" ? effCorrectIdx : null;
      qDoc.maxScore =
        effectiveType === "mcq" ? 1 : Math.max(...qDoc.options.map((o) => Number(o.score) || 0), 1);
    } else if (correctOptionIndex !== undefined && qDoc.questionType === "mcq") {
      qDoc.correctOptionIndex = Number(correctOptionIndex);
    }

    qDoc.updatedAt = new Date();
    await qDoc.save();
    const out = qDoc.toObject();
    out.id = out._id.toString();
    res.json({ success: true, question: out });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/kccpa/questions/:id/toggle — Toggle active status
router.patch("/questions/:id/toggle", async (req, res) => {
  try {
    const qDoc = await AssessmentQuestion.findById(req.params.id);
    if (!qDoc) return res.status(404).json({ error: "Question not found" });
    qDoc.isActive = !qDoc.isActive;
    qDoc.updatedAt = new Date();
    await qDoc.save();
    res.json({ success: true, isActive: qDoc.isActive });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/kccpa/questions/:id — Delete a question
router.delete("/questions/:id", async (req, res) => {
  try {
    await AssessmentQuestion.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/questions/bulk — Bulk import questions from JSON array (parsed from CSV or JSON upload)
router.post("/questions/bulk", async (req, res) => {
  try {
    const items = Array.isArray(req.body.questions) ? req.body.questions : [];
    if (items.length === 0) {
      return res.status(400).json({ error: "No questions provided in bulk payload." });
    }

    const docsToInsert = [];
    const errors = [];

    items.forEach((raw, i) => {
      const rowNum = i + 1;
      const moduleId = String(raw.moduleId || "").trim().toLowerCase();
      const edition = String(raw.edition || "").trim().toLowerCase();
      const subtestKey = String(raw.subtestKey || "").trim();
      const prompt = String(raw.prompt || "").trim();
      const questionType = ["mcq", "likert", "sjt"].includes(String(raw.questionType || "").toLowerCase())
        ? String(raw.questionType).toLowerCase()
        : "likert";

      if (!moduleId || !edition || !subtestKey || !prompt) {
        errors.push(`Row ${rowNum}: Missing required moduleId, edition, subtestKey, or prompt.`);
        return;
      }

      const rawOptions = Array.isArray(raw.options) ? raw.options : [];
      if (rawOptions.length < 2) {
        errors.push(`Row ${rowNum}: Must provide at least 2 options.`);
        return;
      }

      const correctIdx =
        questionType === "mcq" && raw.correctOptionIndex !== undefined && raw.correctOptionIndex !== null && raw.correctOptionIndex !== ""
          ? Number(raw.correctOptionIndex)
          : questionType === "mcq"
          ? 0
          : null;

      const cleanOptions = rawOptions.map((o, idx) => ({
        text: String(o.text || o || "").trim(),
        textMr: String(o.textMr || "").trim(),
        score: questionType === "mcq" ? (idx === correctIdx ? 1 : 0) : Number(o.score ?? idx + 1)
      }));

      docsToInsert.push({
        moduleId,
        edition,
        subtestKey,
        questionType,
        prompt,
        promptMr: String(raw.promptMr || "").trim(),
        options: cleanOptions,
        correctOptionIndex: correctIdx,
        reverseScored: Boolean(raw.reverseScored),
        maxScore: questionType === "mcq" ? 1 : Math.max(...cleanOptions.map((o) => Number(o.score) || 0), 1),
        explanation: String(raw.explanation || "").trim(),
        order: Number(raw.order) || 100 + i,
        isActive: raw.isActive !== false
      });
    });

    let createdCount = 0;
    if (docsToInsert.length > 0) {
      const inserted = await AssessmentQuestion.insertMany(docsToInsert);
      createdCount = inserted.length;
    }

    res.status(201).json({
      success: true,
      createdCount,
      skippedCount: errors.length,
      errors: errors.slice(0, 20)
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/kccpa/questions/restore-samples — Ensure all default sample questions exist
router.post("/questions/restore-samples", async (req, res) => {
  try {
    const existing = await AssessmentQuestion.find({}, "moduleId edition subtestKey prompt");
    const existingKeys = new Set(existing.map((q) => `${q.moduleId}|${q.edition}|${q.subtestKey}|${q.prompt}`));
    const missing = DEFAULT_SAMPLE_QUESTIONS.filter(
      (q) => !existingKeys.has(`${q.moduleId}|${q.edition}|${q.subtestKey}|${q.prompt}`)
    );
    if (missing.length > 0) {
      await AssessmentQuestion.insertMany(missing);
    }
    res.json({ success: true, restoredCount: missing.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/submit — Score & store patient/user assessment submission
router.post("/submit", async (req, res) => {
  try {
    const {
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      age,
      edition,
      language,
      mode,
      answers,
      durationSeconds,
      assignmentId
    } = req.body;

    if (!patientName || !edition || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: "patientName, edition, and at least one answer are required." });
    }

    const qIds = answers.map((a) => a.questionId).filter(Boolean);
    const dbQuestions = await AssessmentQuestion.find({ _id: { $in: qIds } });
    const qMap = new Map(dbQuestions.map((q) => [q._id.toString(), q]));

    const dbModules = await AssessmentTest.find({});
    const modMap = new Map(dbModules.map((m) => [m.moduleId, m]));
    const subtestMetaMap = new Map();
    dbModules.forEach((m) => {
      (m.subtests || []).forEach((s) => {
        subtestMetaMap.set(`${m.moduleId}:${s.key}`, s);
      });
    });

    const scoredAnswers = [];
    const moduleAgg = {};
    const subtestAgg = {};
    const strengthAgg = {};
    STRENGTH_CATEGORIES.forEach((c) => {
      strengthAgg[c] = { earned: 0, max: 0 };
    });

    answers.forEach((ans) => {
      const q = qMap.get(String(ans.questionId));
      if (!q) return;
      const selIdx = Number(ans.selectedIndex);
      if (isNaN(selIdx) || selIdx < 0 || selIdx >= (q.options || []).length) return;

      let scoreEarned = 0;
      let maxPossible = Number(q.maxScore) || 1;
      let isCorrect = null;

      if (q.questionType === "mcq") {
        maxPossible = 1;
        isCorrect = selIdx === Number(q.correctOptionIndex);
        scoreEarned = isCorrect ? 1 : 0;
      } else {
        const opt = q.options[selIdx];
        const rawScore = Number(opt?.score ?? selIdx + 1);
        maxPossible = Math.max(...(q.options || []).map((o) => Number(o.score) || 0), 5);
        scoreEarned = q.reverseScored ? Math.max(1, maxPossible + 1 - rawScore) : rawScore;
      }

      scoredAnswers.push({
        questionId: q._id.toString(),
        moduleId: q.moduleId,
        subtestKey: q.subtestKey,
        selectedIndex: selIdx,
        scoreEarned,
        maxPossible,
        isCorrect
      });

      if (!moduleAgg[q.moduleId]) {
        const mInfo = modMap.get(q.moduleId);
        moduleAgg[q.moduleId] = {
          title: mInfo?.title || q.moduleId,
          titleMr: mInfo?.titleMr || "",
          earned: 0,
          max: 0,
          questionsAnswered: 0
        };
      }
      moduleAgg[q.moduleId].earned += scoreEarned;
      moduleAgg[q.moduleId].max += maxPossible;
      moduleAgg[q.moduleId].questionsAnswered += 1;

      const sKey = `${q.moduleId}:${q.subtestKey}`;
      const sMeta = subtestMetaMap.get(sKey);
      if (!subtestAgg[q.subtestKey]) {
        subtestAgg[q.subtestKey] = {
          moduleId: q.moduleId,
          key: q.subtestKey,
          name: sMeta?.name || q.subtestKey,
          nameMr: sMeta?.nameMr || "",
          strengthCategory: sMeta?.strengthCategory || "",
          earned: 0,
          max: 0
        };
      }
      subtestAgg[q.subtestKey].earned += scoreEarned;
      subtestAgg[q.subtestKey].max += maxPossible;

      const sCat = sMeta?.strengthCategory;
      if (sCat && strengthAgg[sCat]) {
        strengthAgg[sCat].earned += scoreEarned;
        strengthAgg[sCat].max += maxPossible;
      }
    });

    if (scoredAnswers.length === 0) {
      return res.status(400).json({ error: "No valid answers matched active assessment questions." });
    }

    const moduleScores = {};
    let totalEarned = 0;
    let totalMax = 0;
    Object.entries(moduleAgg).forEach(([mId, val]) => {
      const pct = val.max > 0 ? Math.round((val.earned / val.max) * 100) : 0;
      moduleScores[mId] = { ...val, percentage: pct };
      totalEarned += val.earned;
      totalMax += val.max;
    });

    const subtestScores = {};
    Object.entries(subtestAgg).forEach(([k, val]) => {
      subtestScores[k] = {
        ...val,
        percentage: val.max > 0 ? Math.round((val.earned / val.max) * 100) : 0
      };
    });

    // Compute RIASEC Top-3 code
    let riasecCode = "";
    const riasecEntries = Object.keys(RIASEC_LETTER)
      .filter((k) => subtestScores[k])
      .map((k) => ({ letter: RIASEC_LETTER[k], pct: subtestScores[k].percentage }))
      .sort((a, b) => b.pct - a.pct);
    if (riasecEntries.length > 0) {
      riasecCode = riasecEntries
        .slice(0, 3)
        .map((e) => e.letter)
        .join("");
    }

    // Compute Big Five Profile
    const bigFiveProfile = {};
    ["openness", "conscientiousness", "extraversion", "agreeableness", "emotional_stability"].forEach((trait) => {
      if (subtestScores[trait]) bigFiveProfile[trait] = subtestScores[trait].percentage;
    });

    // Compute 8 Personal Strengths Profile
    const strengthsProfile = {};
    STRENGTH_CATEGORIES.forEach((cat) => {
      const s = strengthAgg[cat];
      strengthsProfile[cat] = s.max > 0 ? Math.round((s.earned / s.max) * 100) : 0;
    });

    const overallPercentage = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;
    const careerSuggestions = computeCareerSuggestions({ edition, riasecCode, strengthsProfile });

    const submission = new AssessmentSubmission({
      submissionId: `KCCPA-${Date.now()}`,
      patientId: patientId || "",
      patientName: patientName.trim(),
      patientEmail: (patientEmail || "").toLowerCase().trim(),
      patientPhone: (patientPhone || "").trim(),
      age: age ? Number(age) : null,
      edition,
      language: language || "both",
      mode: mode || (Object.keys(moduleScores).length > 1 ? "battery" : "single"),
      modulesCompleted: Object.keys(moduleScores),
      answers: scoredAnswers,
      moduleScores,
      subtestScores,
      riasecCode,
      bigFiveProfile,
      strengthsProfile,
      overallPercentage,
      careerSuggestions,
      durationSeconds: Number(durationSeconds) || 0
    });

    await submission.save();

    if (assignmentId) {
      await AssessmentAssignment.findByIdAndUpdate(assignmentId, {
        status: "completed",
        submissionId: submission.submissionId,
        completedAt: new Date()
      }).catch(() => {});
    }

    const formatted = submission.toObject();
    formatted.id = formatted._id.toString();
    res.status(201).json({ success: true, submission: formatted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/kccpa/submissions — Fetch all (Doctor) or filtered by patient email/phone/id
router.get("/submissions", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const { email, phone, patientId } = req.query;
    let filter = {};
    if (email || phone || patientId) {
      const orConds = [];
      if (email) orConds.push({ patientEmail: email.toLowerCase().trim() });
      if (phone) orConds.push({ patientPhone: phone.trim() });
      if (patientId) orConds.push({ patientId: patientId.trim() });
      filter = { $or: orConds };
    }
    const list = await AssessmentSubmission.find(filter).sort({ createdAt: -1 });
    res.json(
      list.map((s) => {
        const doc = s.toObject();
        doc.id = doc._id.toString();
        return doc;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/kccpa/submissions/:id/notes — Doctor saves counsellor notes
router.patch("/submissions/:id/notes", async (req, res) => {
  try {
    const sub = await AssessmentSubmission.findByIdAndUpdate(
      req.params.id,
      { doctorNotes: req.body.doctorNotes || "", reviewedByDoctor: true },
      { new: true }
    );
    if (!sub) return res.status(404).json({ error: "Submission not found" });
    const doc = sub.toObject();
    doc.id = doc._id.toString();
    res.json({ success: true, submission: doc });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/kccpa/submissions/:id
router.delete("/submissions/:id", async (req, res) => {
  try {
    await AssessmentSubmission.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- PATIENT ASSIGNMENTS ---
router.get("/assignments", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const { email, phone, patientId } = req.query;
    let filter = {};
    if (email || phone || patientId) {
      const orConds = [];
      if (email) orConds.push({ patientEmail: email.toLowerCase().trim() });
      if (phone) orConds.push({ patientPhone: phone.trim() });
      if (patientId) orConds.push({ patientId: patientId.trim() });
      filter = { $or: orConds };
    }
    const items = await AssessmentAssignment.find(filter).sort({ assignedAt: -1 });
    res.json(
      items.map((a) => {
        const doc = a.toObject();
        doc.id = doc._id.toString();
        return doc;
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/assignments", async (req, res) => {
  try {
    const { patientId, patientName, patientEmail, patientPhone, edition, moduleIds, language, doctorNote } = req.body;
    if (!patientId || !patientName || !edition) {
      return res.status(400).json({ error: "patientId, patientName, and edition are required." });
    }
    const item = new AssessmentAssignment({
      patientId,
      patientName,
      patientEmail: (patientEmail || "").toLowerCase().trim(),
      patientPhone: (patientPhone || "").trim(),
      edition,
      moduleIds: Array.isArray(moduleIds) ? moduleIds : [],
      language: language || "both",
      doctorNote: doctorNote || ""
    });
    await item.save();
    const doc = item.toObject();
    doc.id = doc._id.toString();
    res.status(201).json({ success: true, assignment: doc });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete("/assignments/:id", async (req, res) => {
  try {
    await AssessmentAssignment.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = { router, seedKccpaIfEmpty };
