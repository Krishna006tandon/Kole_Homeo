const mongoose = require("mongoose");

const AssessmentAssignmentSchema = new mongoose.Schema({
  patientId: { type: String, required: true, index: true },
  patientName: { type: String, required: true },
  patientEmail: { type: String, default: "", lowercase: true, trim: true },
  patientPhone: { type: String, default: "", trim: true },
  edition: {
    type: String,
    required: true,
    enum: ["junior", "explorer", "career", "professional", "advanced"]
  },
  moduleIds: { type: [String], default: [] }, // empty = full 8-module battery
  language: { type: String, enum: ["en", "mr", "both"], default: "both" },
  status: { type: String, enum: ["assigned", "in_progress", "completed"], default: "assigned" },
  doctorNote: { type: String, default: "" },
  submissionId: { type: String, default: "" },
  assignedAt: { type: Date, default: Date.now },
  completedAt: { type: Date, default: null }
});

module.exports = mongoose.model("AssessmentAssignment", AssessmentAssignmentSchema);
