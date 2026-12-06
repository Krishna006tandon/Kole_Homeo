const mongoose = require("mongoose");

const FamilyMemberSchema = new mongoose.Schema({
  patientId: { type: String, default: "" },
  name: { type: String, required: true, trim: true },
  relation: { type: String, required: true, trim: true },
  age: { type: Number, default: null },
  gender: { type: String, default: "Other" },
  medicalHistory: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

const PatientSchema = new mongoose.Schema({
  customId: { type: String, unique: true },
  patientId: { type: String, default: "" },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  address: { type: String, default: "" },
  city: { type: String, default: "Akola" },
  familyMembers: [FamilyMemberSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Patient", PatientSchema);
