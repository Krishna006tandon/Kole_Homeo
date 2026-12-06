const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    customId: {
      type: String,
      unique: true,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true
    },
    originalPrice: {
      type: Number,
      default: null
    },
    stockStatus: {
      type: String,
      enum: ["in_stock", "out_of_stock"],
      default: "in_stock"
    },
    badge: {
      type: String,
      default: ""
    },
    image: {
      type: String,
      default: "/images/logo.jpg"
    },
    description: {
      type: String,
      required: true
    },
    usage: {
      type: String,
      default: "Take as advised by Dr. Harshalata Kole."
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Product", productSchema);
