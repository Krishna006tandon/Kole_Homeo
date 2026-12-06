const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      default: ""
    },
    age: {
      type: Number,
      default: null
    },
    service: {
      type: String,
      required: true,
      trim: true
    },
    date: {
      type: String,
      default: () => new Date().toISOString().split("T")[0]
    },
    timeSlot: {
      type: String,
      default: "11:00 AM - 11:30 AM"
    },
    concern: {
      type: String,
      default: ""
    },
    message: {
      type: String,
      default: ""
    },
    patientId: {
      type: String,
      default: ""
    },
    bookingFor: {
      type: String,
      default: "Self"
    },
    bookedByName: {
      type: String,
      default: ""
    },
    bookedByEmail: {
      type: String,
      default: ""
    },
    isWalkIn: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Completed", "Cancelled"],
      default: "Pending"
    },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid (Razorpay)", "Pay at Clinic"],
      default: "Unpaid"
    },
    paymentAmount: {
      type: Number,
      default: 0
    },
    originalAmount: {
      type: Number,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    couponCode: {
      type: String,
      default: ""
    },
    paymentId: {
      type: String,
      default: ""
    },
    doctorNotes: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
