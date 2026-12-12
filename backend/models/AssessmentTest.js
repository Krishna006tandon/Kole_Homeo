const mongoose = require("mongoose");

const SubtestSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true },
    nameMr: { type: String, default: "" },
    blueprintCount: { type: Number, default: 5 },
    strengthCategory: { type: String, default: "" }
  },
  { _id: false }
);

const AssessmentTestSchema = new mongoose.Schema({
  moduleId: { type: String, required: true, unique: true }, // aptitude, interest, personality, emotional, social, values, academic, readiness
  order: { type: Number, default: 1 },
  title: { type: String, required: true },
  titleMr: { type: String, default: "" },
  subtitle: { type: String, default: "" },
  subtitleMr: { type: String, default: "" },
  description: { type: String, default: "" },
  descriptionMr: { type: String, default: "" },
  icon: { type: String, default: "fa-clipboard-check" },
  color: { type: String, default: "#0080B8" },
  durationMinutes: { type: Number, default: 20 },
  blueprintTotalQuestions: { type: Number, default: 30 },
  questionFormat: { type: String, enum: ["mcq", "likert", "sjt", "mixed"], default: "mixed" },
  scoringMethod: {
    type: String,
    enum: ["aptitude", "riasec", "big_five", "competency", "profile"],
    default: "competency"
  },
  enabledEditions: {
    type: [String],
    default: ["junior", "explorer", "career", "professional", "advanced"]
  },
  subtests: [SubtestSchema],
  accessMode: {
    type: String,
    enum: ["public", "patient_login", "doctor_assigned"],
    default: "public"
  },
  fee: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("AssessmentTest", AssessmentTestSchema);
