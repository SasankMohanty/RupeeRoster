export const EXPENSE_CATEGORIES = [
  { value: "groceries", label: "Groceries", color: "#10b981" },
  { value: "utilities", label: "Utilities", color: "#3b82f6" },
  { value: "entertainment", label: "Entertainment", color: "#8b5cf6" },
  { value: "transportation", label: "Transportation", color: "#f59e0b" },
  { value: "dining", label: "Dining", color: "#ef4444" },
  { value: "shopping", label: "Shopping", color: "#ec4899" },
  { value: "healthcare", label: "Healthcare", color: "#14b8a6" },
  { value: "education", label: "Education", color: "#6366f1" },
  { value: "housing", label: "Housing", color: "#84cc16" },
  { value: "insurance", label: "Insurance", color: "#06b6d4" },
  { value: "personal", label: "Personal", color: "#f97316" },
  { value: "travel", label: "Travel", color: "#a855f7" },
  { value: "gifts", label: "Gifts", color: "#e11d48" },
  { value: "subscriptions", label: "Subscriptions", color: "#0ea5e9" },
  { value: "other", label: "Other", color: "#64748b" },
];

export const INCOME_SOURCES = [
  { value: "salary", label: "Salary", color: "#10b981" },
  { value: "freelance", label: "Freelance", color: "#3b82f6" },
  { value: "business", label: "Business", color: "#8b5cf6" },
  { value: "investments", label: "Investments", color: "#f59e0b" },
  { value: "rental", label: "Rental", color: "#ef4444" },
  { value: "dividends", label: "Dividends", color: "#ec4899" },
  { value: "bonus", label: "Bonus", color: "#14b8a6" },
  { value: "commission", label: "Commission", color: "#6366f1" },
  { value: "interest", label: "Interest", color: "#84cc16" },
  { value: "gifts", label: "Gifts", color: "#e11d48" },
  { value: "refunds", label: "Refunds", color: "#06b6d4" },
  { value: "other", label: "Other", color: "#64748b" },
];

export const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "bi-weekly", label: "Bi-weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "yearly", label: "Yearly" },
];

export const formatCurrency = (amount, currency = "INR") => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const getCategoryColor = (category) => {
  const cat = EXPENSE_CATEGORIES.find((c) => c.value === category);
  return cat?.color || "#64748b";
};

export const getSourceColor = (source) => {
  const src = INCOME_SOURCES.find((s) => s.value === source);
  return src?.color || "#64748b";
};
