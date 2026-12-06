const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      unique: true,
      required: true
    },
    productTitle: {
      type: String,
      required: true
    },
    productId: {
      type: String,
      default: ""
    },
    amount: {
      type: Number,
      required: true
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
    customerName: {
      type: String,
      required: true
    },
    customerPhone: {
      type: String,
      required: true
    },
    customerEmail: {
      type: String,
      default: ""
    },
    customerAddress: {
      type: String,
      default: ""
    },
    paymentMethod: {
      type: String,
      enum: ["Razorpay (UPI/Cards)", "WhatsApp Order", "Cash on Delivery"],
      default: "Razorpay (UPI/Cards)"
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Completed", "Failed"],
      default: "Pending"
    },
    razorpayOrderId: {
      type: String,
      default: ""
    },
    razorpayPaymentId: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Order", orderSchema);
