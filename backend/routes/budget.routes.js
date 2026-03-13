const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const Budget = require("../models/Budget");
const Expense = require("../models/Expense");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const targetMonth = month ? parseInt(month) : now.getMonth() + 1;
    const targetYear = year ? parseInt(year) : now.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month: targetMonth,
      year: targetYear,
    }).sort({ category: 1 });

    res.json({ success: true, data: budgets });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post(
  "/",
  [
    body("category").notEmpty().withMessage("Category is required"),
    body("limit")
      .isFloat({ min: 0.01 })
      .withMessage("Limit must be greater than 0"),
    body("month")
      .isInt({ min: 1, max: 12 })
      .withMessage("Month must be between 1 and 12"),
    body("year").isInt({ min: 2000 }).withMessage("Valid year is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const { category, limit, month, year, alertThreshold } = req.body;

      const existingBudget = await Budget.findOne({
        user: req.user._id,
        category,
        month,
        year,
      });

      if (existingBudget) {
        return res.status(400).json({
          success: false,
          message: "Budget for this category already exists for this month",
        });
      }

      const startOfMonth = new Date(year, month - 1, 1);
      const endOfMonth = new Date(year, month, 0);

      const expenseTotal = await Expense.aggregate([
        {
          $match: {
            user: req.user._id,
            category,
            date: { $gte: startOfMonth, $lte: endOfMonth },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      const budget = await Budget.create({
        user: req.user._id,
        category,
        limit,
        month,
        year,
        alertThreshold: alertThreshold || 80,
        spent: expenseTotal[0]?.total || 0,
      });

      res.status(201).json({ success: true, data: budget });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

router.get("/summary", async (req, res) => {
  try {
    const now = new Date();
    const month = req.query.month
      ? parseInt(req.query.month)
      : now.getMonth() + 1;
    const year = req.query.year ? parseInt(req.query.year) : now.getFullYear();

    const budgets = await Budget.find({
      user: req.user._id,
      month,
      year,
    });

    const totalBudgeted = budgets.reduce((sum, b) => sum + b.limit, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
    const overBudget = budgets.filter((b) => b.spent > b.limit);
    const nearLimit = budgets.filter((b) => {
      const percentage = (b.spent / b.limit) * 100;
      return percentage >= b.alertThreshold && percentage < 100;
    });

    res.json({
      success: true,
      data: {
        totalBudgeted,
        totalSpent,
        remaining: totalBudgeted - totalSpent,
        budgetCount: budgets.length,
        overBudgetCount: overBudget.length,
        nearLimitCount: nearLimit.length,
        budgets,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!budget) {
      return res
        .status(404)
        .json({ success: false, message: "Budget not found" });
    }
    res.json({ success: true, data: budget });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!budget) {
      return res
        .status(404)
        .json({ success: false, message: "Budget not found" });
    }
    res.json({ success: true, message: "Budget deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
