const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "groceries",
        "utilities",
        "entertainment",
        "transportation",
        "dining",
        "shopping",
        "healthcare",
        "education",
        "housing",
        "insurance",
        "personal",
        "travel",
        "gifts",
        "subscriptions",
        "other",
      ],
    },
    limit: {
      type: Number,
      required: [true, "Budget limit is required"],
      min: [0.01, "Budget limit must be greater than 0"],
    },
    spent: {
      type: Number,
      default: 0,
      min: 0,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
      min: 2000,
    },
    alertThreshold: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

budgetSchema.index(
  { user: 1, category: 1, month: 1, year: 1 },
  { unique: true }
);

budgetSchema.virtual("percentageSpent").get(function () {
  return this.limit > 0 ? Math.round((this.spent / this.limit) * 100) : 0;
});

budgetSchema.virtual("remaining").get(function () {
  return Math.max(0, this.limit - this.spent);
});

budgetSchema.set("toJSON", { virtuals: true });
budgetSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Budget", budgetSchema);
