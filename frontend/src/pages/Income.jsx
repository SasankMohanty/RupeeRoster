import { useState, useEffect } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  INCOME_SOURCES,
  FREQUENCIES,
  formatCurrency,
  formatDate,
  getSourceColor,
} from "../utils/constants";

const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [formData, setFormData] = useState({
    amount: "",
    source: "salary",
    description: "",
    date: new Date().toISOString().split("T")[0],
    isRecurring: false,
    frequency: null,
  });

  const fetchIncomes = async () => {
    try {
      const res = await api.get("/income?limit=50");
      setIncomes(res.data.data);
    } catch (error) {
      toast.error("Failed to fetch income");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...formData };
      if (!data.isRecurring) data.frequency = null;

      if (editingIncome) {
        await api.put(`/income/${editingIncome._id}`, data);
        toast.success("Income updated!");
      } else {
        await api.post("/income", data);
        toast.success("Income added!");
      }
      setShowModal(false);
      setEditingIncome(null);
      setFormData({
        amount: "",
        source: "salary",
        description: "",
        date: new Date().toISOString().split("T")[0],
        isRecurring: false,
        frequency: null,
      });
      fetchIncomes();
    } catch (error) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (income) => {
    setEditingIncome(income);
    setFormData({
      amount: income.amount,
      source: income.source,
      description: income.description || "",
      date: income.date.split("T")[0],
      isRecurring: income.isRecurring,
      frequency: income.frequency,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this income?")) return;
    try {
      await api.delete(`/income/${id}`);
      toast.success("Income deleted!");
      fetchIncomes();
    } catch (error) {
      toast.error("Failed to delete income");
    }
  };

  const openAddModal = () => {
    setEditingIncome(null);
    setFormData({
      amount: "",
      source: "salary",
      description: "",
      date: new Date().toISOString().split("T")[0],
      isRecurring: false,
      frequency: null,
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">Loading...</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Income</h1>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
        >
          <FiPlus /> Add Income
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Date
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Source
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Description
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Frequency
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Amount
                </th>
                <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {incomes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-500">
                    No income recorded yet
                  </td>
                </tr>
              ) : (
                incomes.map((income) => (
                  <tr key={income._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(income.date)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-medium text-white"
                        style={{
                          backgroundColor: getSourceColor(income.source),
                        }}
                      >
                        {INCOME_SOURCES.find((s) => s.value === income.source)
                          ?.label || income.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {income.description || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {income.isRecurring ? income.frequency : "One-time"}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-green-600">
                      {formatCurrency(income.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(income)}
                          className="p-2 text-gray-500 hover:text-blue-600 transition"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(income._id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-semibold">
                {editingIncome ? "Edit Income" : "Add Income"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FiX size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Source
                </label>
                <select
                  value={formData.source}
                  onChange={(e) =>
                    setFormData({ ...formData, source: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                >
                  {INCOME_SOURCES.map((src) => (
                    <option key={src.value} value={src.value}>
                      {src.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  placeholder="Add a description"
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isRecurring"
                  checked={formData.isRecurring}
                  onChange={(e) =>
                    setFormData({ ...formData, isRecurring: e.target.checked })
                  }
                  className="w-5 h-5 text-green-600 rounded"
                />
                <label
                  htmlFor="isRecurring"
                  className="text-sm font-medium text-gray-700"
                >
                  Recurring Income
                </label>
              </div>
              {formData.isRecurring && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Frequency
                  </label>
                  <select
                    value={formData.frequency || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select frequency</option>
                    {FREQUENCIES.map((freq) => (
                      <option key={freq.value} value={freq.value}>
                        {freq.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition"
              >
                {editingIncome ? "Update Income" : "Add Income"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Income;
