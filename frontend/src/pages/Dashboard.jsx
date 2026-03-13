import { useState, useEffect } from "react";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiPieChart,
} from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import api from "../utils/api";
import { formatCurrency, EXPENSE_CATEGORIES } from "../utils/constants";

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [expenseStats, setExpenseStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, chartRes, expenseRes] = await Promise.all([
          api.get("/transactions/overview"),
          api.get("/transactions/chart-data"),
          api.get("/expenses/stats"),
        ]);
        setOverview(overviewRes.data.data);
        setChartData(chartRes.data.data);
        setExpenseStats(expenseRes.data.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const barData =
    chartData?.expenses?.map((e) => ({
      month: months[e._id.month - 1],
      expenses: e.total,
      income:
        chartData.income.find(
          (i) => i._id.month === e._id.month && i._id.year === e._id.year
        )?.total || 0,
    })) || [];

  const pieData =
    expenseStats?.categoryBreakdown?.map((c) => ({
      name:
        EXPENSE_CATEGORIES.find((cat) => cat.value === c._id)?.label || c._id,
      value: c.total,
      color:
        EXPENSE_CATEGORIES.find((cat) => cat.value === c._id)?.color ||
        "#64748b",
    })) || [];

  const stats = [
    {
      title: "Total Income",
      value: formatCurrency(overview?.currentMonth?.income || 0),
      change: overview?.trends?.incomeChange,
      icon: FiTrendingUp,
      color: "bg-green-500",
    },
    {
      title: "Total Expenses",
      value: formatCurrency(overview?.currentMonth?.expenses || 0),
      change: overview?.trends?.expenseChange,
      icon: FiTrendingDown,
      color: "bg-red-500",
    },
    {
      title: "Balance",
      value: formatCurrency(overview?.currentMonth?.balance || 0),
      icon: FiDollarSign,
      color: "bg-blue-500",
    },
    {
      title: "Categories",
      value: pieData.length,
      icon: FiPieChart,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <stat.icon size={24} />
              </div>
              {stat.change !== undefined && (
                <span
                  className={`text-sm font-medium ${
                    parseFloat(stat.change) >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {parseFloat(stat.change) >= 0 ? "+" : ""}
                  {stat.change}%
                </span>
              )}
            </div>
            <p className="text-gray-500 text-sm">{stat.title}</p>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Income vs Expenses
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="income" fill="#10b981" name="Income" />
              <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Expenses by Category
          </h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No expense data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
