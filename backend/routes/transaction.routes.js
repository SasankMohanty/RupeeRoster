const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");
const Income = require("../models/Income");
const { protect } = require("../middleware/auth");

router.use(protect);

router.get("/", async (req, res) => {
  try {
    const {
      type,
      category,
      source,
      startDate,
      endDate,
      search,
      page = 1,
      limit = 20,
      sortBy = "date",
      sortOrder = "desc",
    } = req.query;

    const expenseQuery = { user: req.user._id };
    const incomeQuery = { user: req.user._id };

    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      expenseQuery.date = dateFilter;
      incomeQuery.date = dateFilter;
    }

    if (category) expenseQuery.category = category;
    if (source) incomeQuery.source = source;

    if (search) {
      const searchRegex = new RegExp(search, "i");
      expenseQuery.description = searchRegex;
      incomeQuery.description = searchRegex;
    }

    let transactions = [];

    if (!type || type === "expense") {
      const expenses = await Expense.find(expenseQuery).lean();
      transactions = transactions.concat(
        expenses.map((e) => ({ ...e, type: "expense" }))
      );
    }

    if (!type || type === "income") {
      const incomes = await Income.find(incomeQuery).lean();
      transactions = transactions.concat(
        incomes.map((i) => ({ ...i, type: "income" }))
      );
    }

    transactions.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });

    const total = transactions.length;
    const startIndex = (page - 1) * limit;
    const paginatedTransactions = transactions.slice(
      startIndex,
      startIndex + parseInt(limit)
    );

    res.json({
      success: true,
      data: paginatedTransactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/overview", async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [currentExpenses, currentIncome, lastExpenses, lastIncome] =
      await Promise.all([
        Expense.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: startOfMonth, $lte: endOfMonth },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Income.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: startOfMonth, $lte: endOfMonth },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Expense.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: startOfLastMonth, $lte: endOfLastMonth },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
        Income.aggregate([
          {
            $match: {
              user: req.user._id,
              date: { $gte: startOfLastMonth, $lte: endOfLastMonth },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]),
      ]);

    const currentExpenseTotal = currentExpenses[0]?.total || 0;
    const currentIncomeTotal = currentIncome[0]?.total || 0;
    const lastExpenseTotal = lastExpenses[0]?.total || 0;
    const lastIncomeTotal = lastIncome[0]?.total || 0;

    res.json({
      success: true,
      data: {
        currentMonth: {
          income: currentIncomeTotal,
          expenses: currentExpenseTotal,
          balance: currentIncomeTotal - currentExpenseTotal,
        },
        lastMonth: {
          income: lastIncomeTotal,
          expenses: lastExpenseTotal,
          balance: lastIncomeTotal - lastExpenseTotal,
        },
        trends: {
          incomeChange: lastIncomeTotal
            ? (
                ((currentIncomeTotal - lastIncomeTotal) / lastIncomeTotal) *
                100
              ).toFixed(1)
            : 0,
          expenseChange: lastExpenseTotal
            ? (
                ((currentExpenseTotal - lastExpenseTotal) / lastExpenseTotal) *
                100
              ).toFixed(1)
            : 0,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/chart-data", async (req, res) => {
  try {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [expensesByMonth, incomeByMonth] = await Promise.all([
      Expense.aggregate([
        { $match: { user: req.user._id, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { month: { $month: "$date" }, year: { $year: "$date" } },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      Income.aggregate([
        { $match: { user: req.user._id, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { month: { $month: "$date" }, year: { $year: "$date" } },
            total: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        expenses: expensesByMonth,
        income: incomeByMonth,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
