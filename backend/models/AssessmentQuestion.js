const mongoose = require("mongoose");

const QuestionOptionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    textMr: { type: String, default: "" },
    score: { type: Number, default: 0 } // Used for Likert / SJT weighted options
  },
  { _id: false }
);

const AssessmentQuestionSchema = new mongoose.Schema({
  moduleId: { type: String, required: true, index: true }, // aptitude, interest, etc.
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
  correctOptionIndex: { type: Number, default: null }, // For objective MCQ
  reverseScored: { type: Boolean, default: false },
  maxScore: { type: Number, default: 5 },
  explanation: { type: String, default: "" },
  order: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

AssessmentQuestionSchema.index({ moduleId: 1, edition: 1, subtestKey: 1 });

module.exports = mongoose.model("AssessmentQuestion", AssessmentQuestionSchema);
