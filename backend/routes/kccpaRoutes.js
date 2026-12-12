const express = require("express");
const AssessmentTest = require("../models/AssessmentTest");
const AssessmentQuestion = require("../models/AssessmentQuestion");
const AssessmentSubmission = require("../models/AssessmentSubmission");
const AssessmentAssignment = require("../models/AssessmentAssignment");
const {
  KCCPA_EDITIONS,
  KCCPA_MODULES,
  KCCPA_CAREER_CLUSTERS,
  KCCPA_INTERVIEW_QUESTIONS,
  KCCPA_DISCLAIMER,
  DEFAULT_SAMPLE_QUESTIONS
} = require("../kccpaSeed");

const router = express.Router();

const RIASEC_LETTER = {
  realistic: "R",
  investigative: "I",
  artistic: "A",
  social: "S",
  enterprising: "E",
  conventional: "C"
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

function getProvisionalBand(pct) {
  if (pct >= 80) return "Very High";
  if (pct >= 60) return "High";
  if (pct >= 40) return "Moderate";
  if (pct >= 20) return "Low";
  return "Very Low";
}

function normalizedPct(earned, minPossible, maxPossible) {
  const span = maxPossible - minPossible;
  if (span <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((earned - minPossible) / span) * 100)));
}

function avgSubtestPct(subtestScores, keys) {
  const vals = keys
    .map((k) => subtestScores[k]?.percentage)
    .filter((v) => typeof v === "number");
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

// Section 12 Transparent 100-Point Career Cluster Compatibility Engine
function computeCareerClusters({ subtestScores, moduleScores }) {
  const readinessAvg = moduleScores.readiness?.percentage ?? null;

  const ranked = KCCPA_CAREER_CLUSTERS.map((cluster) => {
    let availableMax = 0;
    let earnedPoints = 0;

    // Step 1 — Interest fit (0–30)
    const intAvg = avgSubtestPct(subtestScores, cluster.riasec);
    const interestFit = intAvg !== null ? Math.round((intAvg / 100) * 30) : null;
    if (interestFit !== null) {
      earnedPoints += interestFit;
      availableMax += 30;
    }

    // Step 2 — Aptitude fit (0–25)
    const aptAvg = avgSubtestPct(subtestScores, cluster.aptitude);
    const insufficientAptitude = aptAvg === null;
    const aptitudeFit = aptAvg !== null ? Math.round((aptAvg / 100) * 25) : null;
    if (aptitudeFit !== null) {
      earnedPoints += aptitudeFit;
      availableMax += 25;
    }

    // Step 3 — Work-style fit (0–15)
    const workAvg = avgSubtestPct(subtestScores, cluster.workStyle);
    const workStyleFit = workAvg !== null ? Math.round((workAvg / 100) * 15) : null;
    if (workStyleFit !== null) {
      earnedPoints += workStyleFit;
      availableMax += 15;
    }

    // Step 4 — Values fit (0–10)
    const valAvg = avgSubtestPct(subtestScores, cluster.values);
    const valuesFit = valAvg !== null ? Math.round((valAvg / 100) * 10) : null;
    if (valuesFit !== null) {
      earnedPoints += valuesFit;
      availableMax += 10;
    }

    // Step 5 — Social/emotional/behaviour demands (0–10)
    const seAvg = avgSubtestPct(subtestScores, cluster.socialEmotional);
    const socialEmotionalFit = seAvg !== null ? Math.round((seAvg / 100) * 10) : null;
    if (socialEmotionalFit !== null) {
      earnedPoints += socialEmotionalFit;
      availableMax += 10;
    }

    // Step 6 — Readiness (0–10)
    const readinessFit = readinessAvg !== null ? Math.round((readinessAvg / 100) * 10) : null;
    if (readinessFit !== null) {
      earnedPoints += readinessFit;
      availableMax += 10;
    }

    const index = availableMax > 0 ? Math.round((earnedPoints / availableMax) * 100) : 0;

    return {
      id: cluster.id,
      name: cluster.name,
      examplePathways: cluster.examplePathways,
      index,
      earnedPoints,
      availableMax,
      interestFit,
      aptitudeFit,
      insufficientAptitude,
      workStyleFit,
      valuesFit,
      socialEmotionalFit,
      readinessFit
    };
  });

  ranked.sort((a, b) => b.index - a.index);
  return ranked.slice(0, 6);
}

// Section 13 Response Validity & Quality Flags
function computeValidityFlags({ scoredAnswers, qMap, durationSeconds, totalPresented }) {
  const answeredCount = scoredAnswers.length;
  const ratingAnswers = scoredAnswers.filter((a) => qMap.get(a.questionId)?.questionType !== "mcq");
  const ratingCount = ratingAnswers.length;

  const avgSecondsPerItem = answeredCount > 0 && durationSeconds > 0
    ? Number((durationSeconds / answeredCount).toFixed(1))
    : null;

  const rapidCompletion = Boolean(answeredCount >= 10 && avgSecondsPerItem !== null && avgSecondsPerItem < 2.0);

  let straightLineRatio = 0;
  if (ratingCount > 0) {
    const freq = {};
    ratingAnswers.forEach((a) => {
      freq[a.selectedIndex] = (freq[a.selectedIndex] || 0) + 1;
    });
    const maxFreq = Math.max(...Object.values(freq));
    straightLineRatio = Math.round((maxFreq / ratingCount) * 100);
  }
  const straightLineWarning = Boolean(ratingCount >= 10 && straightLineRatio >= 85);

  const missingCount = totalPresented && totalPresented > answeredCount ? totalPresented - answeredCount : 0;

  const flags = [];
  if (rapidCompletion) {
    flags.push(`Rapid completion (${avgSecondsPerItem}s/item). Recommend verifying careful reading during counselling.`);
  }
  if (straightLineWarning) {
    flags.push(`High straight-line responding (${straightLineRatio}% identical rating choices). Review response pattern with client.`);
  }
  if (missingCount > 0) {
    flags.push(`${missingCount} presented item(s) left unanswered.`);
  }

  return {
    answeredCount,
    ratingCount,
    missingCount,
    durationSeconds,
    avgSecondsPerItem,
    rapidCompletion,
    straightLineRatio,
    straightLineWarning,
    status: flags.length > 0 ? "Review Recommended" : "Valid",
    flags
  };
}

// Remove exact duplicate questions
async function deduplicateExactQuestions() {
  const all = await AssessmentQuestion.find({}, "_id moduleId edition subtestKey prompt").sort({ createdAt: 1, _id: 1 });
  const seen = new Set();
  const duplicateIds = [];
  for (const doc of all) {
    const key = `${doc.moduleId}|${doc.edition}|${doc.subtestKey}|${(doc.prompt || "").trim()}`;
    if (seen.has(key)) {
      duplicateIds.push(doc._id);
    } else {
      seen.add(key);
    }
  }
  if (duplicateIds.length > 0) {
    await AssessmentQuestion.deleteMany({ _id: { $in: duplicateIds } });
    console.log(`Removed ${duplicateIds.length} duplicate KCCPA question(s) from MongoDB`);
  }
  return duplicateIds.length;
}

// Seed or auto-upgrade to KCCPA v1.0 Master Bank (singleton lock)
let seedKccpaPromise = null;
async function seedKccpaIfEmpty() {
  if (seedKccpaPromise) return seedKccpaPromise;
  seedKccpaPromise = (async () => {
    try {
      // Ensure all 10 v1.0 modules exist and carry updated domainCode / subtests
      for (const modDef of KCCPA_MODULES) {
        const existing = await AssessmentTest.findOne({ moduleId: modDef.moduleId });
        if (!existing) {
          await AssessmentTest.create(modDef);
        } else {
          existing.domainCode = modDef.domainCode;
          existing.order = modDef.order;
          existing.title = modDef.title;
          existing.titleMr = modDef.titleMr;
          existing.subtitle = modDef.subtitle;
          existing.subtitleMr = modDef.subtitleMr;
          existing.description = modDef.description;
          existing.descriptionMr = modDef.descriptionMr;
          existing.blueprintTotalQuestions = modDef.blueprintTotalQuestions;
          existing.subtests = modDef.subtests;
          existing.updatedAt = new Date();
          await existing.save();
        }
      }

      // Auto-upgrade uncustomized pre-v1 sample bank to KCCPA v1.0 Master Bank
      const v1Count = await AssessmentQuestion.countDocuments({ sourceVersion: "v1.0" });
      if (v1Count === 0) {
        await AssessmentQuestion.deleteMany({ sourceVersion: { $ne: "custom" } });
        await AssessmentQuestion.insertMany(DEFAULT_SAMPLE_QUESTIONS);
        console.log(`Seeded ${DEFAULT_SAMPLE_QUESTIONS.length} KCCPA v1.0 bilingual master items into MongoDB`);
      } else {
        await deduplicateExactQuestions();
      }
    } catch (err) {
      console.warn("KCCPA seed warning:", err.message);
    }
  })();
  return seedKccpaPromise;
}

// GET /api/kccpa/config — Editions, Modules, Interview Questions & Disclaimer
router.get("/config", async (req, res) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  try {
    const includeInactive = req.query.includeInactive === "true";
    const filter = includeInactive ? {} : { isActive: true };
    const modules = await AssessmentTest.find(filter).sort({ order: 1 });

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
      modules: formattedModules,
      interviewQuestions: KCCPA_INTERVIEW_QUESTIONS,
      disclaimer: KCCPA_DISCLAIMER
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

    const scores = cleanOptions.map((o) => Number(o.score) || 0);
    const minScore = questionType === "mcq" ? 0 : Math.min(...scores);
    const maxScore = questionType === "mcq" ? 1 : Math.max(...scores, 1);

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
      minScore,
      maxScore,
      explanation: (explanation || "").trim(),
      sourceVersion: "custom",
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
      const scores = qDoc.options.map((o) => Number(o.score) || 0);
      qDoc.minScore = effectiveType === "mcq" ? 0 : Math.min(...scores);
      qDoc.maxScore = effectiveType === "mcq" ? 1 : Math.max(...scores, 1);
    } else if (correctOptionIndex !== undefined && qDoc.questionType === "mcq") {
      qDoc.correctOptionIndex = Number(correctOptionIndex);
    }

    qDoc.sourceVersion = "custom";
    qDoc.updatedAt = new Date();
    await qDoc.save();
    const out = qDoc.toObject();
    out.id = out._id.toString();
    res.json({ success: true, question: out });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/kccpa/questions/:id/toggle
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

// DELETE /api/kccpa/questions/:id
router.delete("/questions/:id", async (req, res) => {
  try {
    await AssessmentQuestion.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/questions/bulk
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

      const scores = cleanOptions.map((o) => Number(o.score) || 0);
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
        minScore: questionType === "mcq" ? 0 : Math.min(...scores),
        maxScore: questionType === "mcq" ? 1 : Math.max(...scores, 1),
        explanation: String(raw.explanation || "").trim(),
        sourceVersion: "custom",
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

// POST /api/kccpa/questions/restore-samples — Sync v1.0 Master Bank & clean duplicates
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
    const removedDuplicates = await deduplicateExactQuestions();
    res.json({ success: true, restoredCount: missing.length, removedDuplicates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/questions/deduplicate
router.post("/questions/deduplicate", async (req, res) => {
  try {
    const removedCount = await deduplicateExactQuestions();
    res.json({ success: true, removedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/kccpa/submit — KCCPA v1.0 Universal Scoring, Validity Checks & 13 Career Clusters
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
      respondent,
      referralPurpose,
      answers,
      totalPresented,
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

    const editionObj = KCCPA_EDITIONS.find((e) => e.key === edition);
    const formCode = editionObj?.formCode || edition.toUpperCase();

    const scoredAnswers = [];
    const moduleAgg = {};
    const subtestAgg = {};
    const strengthAgg = {};
    STRENGTH_CATEGORIES.forEach((c) => {
      strengthAgg[c] = { earned: 0, min: 0, max: 0 };
    });

    answers.forEach((ans) => {
      const q = qMap.get(String(ans.questionId));
      if (!q) return;
      const selIdx = Number(ans.selectedIndex);
      if (isNaN(selIdx) || selIdx < 0 || selIdx >= (q.options || []).length) return;

      let scoreEarned = 0;
      let minPossible = 0;
      let maxPossible = 1;
      let isCorrect = null;

      if (q.questionType === "mcq") {
        minPossible = 0;
        maxPossible = 1;
        isCorrect = selIdx === Number(q.correctOptionIndex);
        scoreEarned = isCorrect ? 1 : 0;
      } else {
        const opt = q.options[selIdx];
        const scores = (q.options || []).map((o, idx) => Number(o.score ?? idx + 1));
        minPossible = q.minScore !== undefined ? Number(q.minScore) : Math.min(...scores);
        maxPossible = q.maxScore !== undefined ? Number(q.maxScore) : Math.max(...scores);
        const rawScore = Number(opt?.score ?? selIdx + 1);
        // Section 6 Reverse scoring: min + max - raw (e.g. 1+5-raw -> 5,4,3,2,1)
        scoreEarned = q.reverseScored ? minPossible + maxPossible - rawScore : rawScore;
      }

      scoredAnswers.push({
        questionId: q._id.toString(),
        moduleId: q.moduleId,
        subtestKey: q.subtestKey,
        selectedIndex: selIdx,
        scoreEarned,
        minPossible,
        maxPossible,
        isCorrect
      });

      if (!moduleAgg[q.moduleId]) {
        const mInfo = modMap.get(q.moduleId);
        moduleAgg[q.moduleId] = {
          domainCode: mInfo?.domainCode || "",
          title: mInfo?.title || q.moduleId,
          titleMr: mInfo?.titleMr || "",
          earned: 0,
          min: 0,
          max: 0,
          questionsAnswered: 0
        };
      }
      moduleAgg[q.moduleId].earned += scoreEarned;
      moduleAgg[q.moduleId].min += minPossible;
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
          min: 0,
          max: 0
        };
      }
      subtestAgg[q.subtestKey].earned += scoreEarned;
      subtestAgg[q.subtestKey].min += minPossible;
      subtestAgg[q.subtestKey].max += maxPossible;

      const sCat = sMeta?.strengthCategory;
      if (sCat && strengthAgg[sCat]) {
        strengthAgg[sCat].earned += scoreEarned;
        strengthAgg[sCat].min += minPossible;
        strengthAgg[sCat].max += maxPossible;
      }
    });

    if (scoredAnswers.length === 0) {
      return res.status(400).json({ error: "No valid answers matched active assessment questions." });
    }

    // Section 6 Normalized Percentages & Provisional Bands
    const moduleScores = {};
    let totalEarned = 0;
    let totalMin = 0;
    let totalMax = 0;
    Object.entries(moduleAgg).forEach(([mId, val]) => {
      const pct = normalizedPct(val.earned, val.min, val.max);
      moduleScores[mId] = { ...val, percentage: pct, band: getProvisionalBand(pct) };
      totalEarned += val.earned;
      totalMin += val.min;
      totalMax += val.max;
    });

    const subtestScores = {};
    Object.entries(subtestAgg).forEach(([k, val]) => {
      const pct = normalizedPct(val.earned, val.min, val.max);
      subtestScores[k] = { ...val, percentage: pct, band: getProvisionalBand(pct) };
    });

    // Section 11 RIASEC Top-3 Code & Spread
    let riasecCode = "";
    let riasecSpread = 0;
    const riasecEntries = Object.keys(RIASEC_LETTER)
      .filter((k) => subtestScores[k])
      .map((k) => ({ letter: RIASEC_LETTER[k], pct: subtestScores[k].percentage }))
      .sort((a, b) => b.pct - a.pct);
    if (riasecEntries.length > 0) {
      riasecCode = riasecEntries
        .slice(0, 3)
        .map((e) => e.letter)
        .join("");
      riasecSpread = riasecEntries[0].pct - riasecEntries[riasecEntries.length - 1].pct;
    }

    // Personality Continuum Profile
    const bigFiveProfile = {};
    ["openness", "conscientiousness", "extraversion", "agreeableness", "emotional_stability", "assertiveness"].forEach(
      (trait) => {
        if (subtestScores[trait]) bigFiveProfile[trait] = subtestScores[trait].percentage;
      }
    );

    // 8 Personal Strengths Profile (normalized)
    const strengthsProfile = {};
    STRENGTH_CATEGORIES.forEach((cat) => {
      const s = strengthAgg[cat];
      strengthsProfile[cat] = s.max > s.min ? normalizedPct(s.earned, s.min, s.max) : 0;
    });

    const overallPercentage = normalizedPct(totalEarned, totalMin, totalMax);
    const careerClusters = computeCareerClusters({ subtestScores, moduleScores });
    const careerSuggestions = careerClusters.slice(0, 4).map((c) => `${c.name} (${c.index}% profile alignment) — ${c.examplePathways}`);
    const validityFlags = computeValidityFlags({
      scoredAnswers,
      qMap,
      durationSeconds: Number(durationSeconds) || 0,
      totalPresented: Number(totalPresented) || scoredAnswers.length
    });

    const submission = new AssessmentSubmission({
      submissionId: `KCCPA-${Date.now()}`,
      version: "KCCPA v1.0 (2026)",
      patientId: patientId || "",
      patientName: patientName.trim(),
      patientEmail: (patientEmail || "").toLowerCase().trim(),
      patientPhone: (patientPhone || "").trim(),
      age: age ? Number(age) : null,
      edition,
      formCode,
      language: language || "both",
      mode: mode || (Object.keys(moduleScores).length > 1 ? "battery" : "single"),
      respondent: respondent || "Self",
      referralPurpose: (referralPurpose || "").trim(),
      modulesCompleted: Object.keys(moduleScores),
      answers: scoredAnswers,
      moduleScores,
      subtestScores,
      riasecCode,
      riasecSpread,
      bigFiveProfile,
      strengthsProfile,
      careerClusters,
      validityFlags,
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

// GET /api/kccpa/submissions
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

// PATCH /api/kccpa/submissions/:id/notes — Save Counsellor Notes, 11 Interview Answers & 30/90/365 Action Plan
router.patch("/submissions/:id/notes", async (req, res) => {
  try {
    const updateObj = { reviewedByDoctor: true };
    if (req.body.doctorNotes !== undefined) updateObj.doctorNotes = req.body.doctorNotes;
    if (req.body.counsellorInterview !== undefined) updateObj.counsellorInterview = req.body.counsellorInterview;
    if (req.body.actionPlan !== undefined) updateObj.actionPlan = req.body.actionPlan;

    const sub = await AssessmentSubmission.findByIdAndUpdate(req.params.id, updateObj, { new: true });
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
