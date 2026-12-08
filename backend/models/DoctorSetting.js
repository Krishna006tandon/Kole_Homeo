const mongoose = require("mongoose");

const doctorSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "clinic_settings"
    },
    doctorName: {
      type: String,
      default: "Dr. Harshalata Kole"
    },
    clinicPhone: {
      type: String,
      default: "+91 94056 77862"
    },
    passcode: {
      type: String,
      default: "doctor123"
    },
    pin: {
      type: String,
      default: "1234"
    },
    consultationFeeOnline: {
      type: Number,
      default: 500
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("DoctorSetting", doctorSettingSchema);
