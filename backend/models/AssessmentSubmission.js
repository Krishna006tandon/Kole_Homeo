const mongoose = require("mongoose");

const AnswerRecordSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    moduleId: { type: String, required: true },
    subtestKey: { type: String, required: true },
    selectedIndex: { type: Number, required: true },
    scoreEarned: { type: Number, default: 0 },
    maxPossible: { type: Number, default: 1 },
    isCorrect: { type: Boolean, default: null }
  },
  { _id: false }
);

const AssessmentSubmissionSchema = new mongoose.Schema({
  submissionId: { type: String, required: true, unique: true },
  patientId: { type: String, default: "" },
  patientName: { type: String, required: true, trim: true },
  patientEmail: { type: String, default: "", lowercase: true, trim: true },
  patientPhone: { type: String, default: "", trim: true },
  age: { type: Number, default: null },
  edition: {
    type: String,
    required: true,
    enum: ["junior", "explorer", "career", "professional", "advanced"]
  },
  language: { type: String, enum: ["en", "mr", "both"], default: "both" },
  mode: { type: String, enum: ["single", "battery"], default: "single" },
  modulesCompleted: { type: [String], default: [] },
  answers: [AnswerRecordSchema],
  moduleScores: { type: mongoose.Schema.Types.Mixed, default: {} },
  subtestScores: { type: mongoose.Schema.Types.Mixed, default: {} },
  riasecCode: { type: String, default: "" },
  bigFiveProfile: { type: mongoose.Schema.Types.Mixed, default: {} },
  strengthsProfile: { type: mongoose.Schema.Types.Mixed, default: {} },
  overallPercentage: { type: Number, default: 0 },
  careerSuggestions: { type: [String], default: [] },
  durationSeconds: { type: Number, default: 0 },
  doctorNotes: { type: String, default: "" },
  reviewedByDoctor: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AssessmentSubmission", AssessmentSubmissionSchema);
