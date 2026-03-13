const mongoose = require("mongoose");

const incomeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    source: {
      type: String,
      required: [true, "Source is required"],
      enum: [
        "salary",
        "freelance",
        "business",
        "investments",
        "rental",
        "dividends",
        "bonus",
        "commission",
        "interest",
        "gifts",
        "refunds",
        "other",
      ],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      enum: [
        "daily",
        "weekly",
        "bi-weekly",
        "monthly",
        "quarterly",
        "yearly",
        null,
      ],
      default: null,
    },
    nextDueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
incomeSchema.index({ user: 1, date: -1 });
incomeSchema.index({ user: 1, source: 1 });

module.exports = mongoose.model("Income", incomeSchema);
