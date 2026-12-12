const mongoose = require("mongoose");

const QuestionOptionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    textMr: { type: String, default: "" },
    score: { type: Number, default: 0 }
  },
  { _id: false }
);

const AssessmentQuestionSchema = new mongoose.Schema({
  moduleId: { type: String, required: true, index: true },
  edition: {
    type: String,
    required: true,
    enum: ["junior", "explorer", "career", "professional", "advanced"],
    index: true
  },
  subtestKey: { type: String, required: true, index: true },
  questionType: {
    type: String,
    enum: ["mcq", "likert", "sjt"],
    default: "likert"
  },
  prompt: { type: String, required: true },
  promptMr: { type: String, default: "" },
  options: [QuestionOptionSchema],
  correctOptionIndex: { type: Number, default: null },
  reverseScored: { type: Boolean, default: false },
  minScore: { type: Number, default: 1 },
  maxScore: { type: Number, default: 5 },
  explanation: { type: String, default: "" },
  sourceVersion: { type: String, default: "custom", index: true }, // "v1.0" or "custom"
  order: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AssessmentQuestionSchema.index({ moduleId: 1, edition: 1, subtestKey: 1 });

module.exports = mongoose.model("AssessmentQuestion", AssessmentQuestionSchema);
