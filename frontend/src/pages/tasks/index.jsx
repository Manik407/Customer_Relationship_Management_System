import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import api from "../../lib/api";

export default function TasksPage() {
  const { user } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    dueDate: "",
    status: "Open",
    priority: "Low",
    relatedTo: "",
    relatedModel: "Lead",
    owner: user?.id || "",
  });

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks");
      let data = res.data.data;
      if (user?.role === "agent") {
        data = data.filter((t) => t.owner?._id === user.id);
      }
      setTasks(data);
      setFilteredTasks(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) fetchTasks();
  }, [user]);

  useEffect(() => {
    let data = [...tasks];
    if (statusFilter) data = data.filter((t) => t.status === statusFilter);
    if (search)
      data = data.filter((t) =>
        t.title.toLowerCase().includes(search.toLowerCase())
      );
    setFilteredTasks(data);
  }, [statusFilter, search, tasks]);

  const openModal = (task = null) => {
    if (user?.role !== "admin") return;

    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        dueDate: task.dueDate.slice(0, 10),
        status: task.status,
        priority: task.priority,
        relatedTo: task.relatedTo || "",
        relatedModel: task.relatedModel,
        owner: task.owner?._id || "",
      });
    } else {
      setEditingTask(null);
      setFormData({
        title: "",
        dueDate: "",
        status: "Open",
        priority: "Low",
        relatedTo: "",
        relatedModel: "Lead",
        owner: user?.id || "",
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.relatedTo) delete payload.relatedTo;

      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Task request failed");
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this task?")) {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    }
  };

  const isOverdue = (dueDate, status) => {
    if (status === "Done") return false;
    return new Date(dueDate) < new Date();
  };

  const statusColors = {
    Open: "bg-[#BEE9E8] text-[#1B4965]",
    "In Progress": "bg-[#62B6CB] text-[#CAE9FF]",
    Done: "bg-[#5FA8D3] text-[#CAE9FF]",
  };

  const priorityColors = {
    Low: "bg-[#BEE9E8] text-[#1B4965]",
    Medium: "bg-[#62B6CB] text-[#CAE9FF]",
    High: "bg-red-100 text-red-800",
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#CAE9FF]">
        {user?.role === "admin" && <Navbar />}

        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-[#1B4965]">Tasks</h1>
            {user?.role === "admin" && (
              <button
                onClick={() => openModal()}
                className="bg-[#5FA8D3] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#62B6CB] transition-colors"
              >
                + New Task
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
              type="text"
              placeholder="Search by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border px-3 py-2 rounded w-full sm:w-1/3 focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border px-3 py-2 rounded w-full sm:w-1/4 focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
            >
              <option value="">All Status</option>
              {Object.keys(statusColors).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Tasks Table */}
          <div className="overflow-x-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-[#BEE9E8]">
                  <th className="px-4 py-2">Title</th>
                  <th className="px-4 py-2">Due Date</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Priority</th>
                  <th className="px-4 py-2">Related To</th>
                  <th className="px-4 py-2">Owner</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((t) => (
                  <tr
                    key={t._id}
                    className={`border-b hover:bg-[#BEE9E8] transition-colors ${
                      isOverdue(t.dueDate, t.status) ? "bg-red-50" : ""
                    }`}
                  >
                    <td className="px-4 py-2">{t.title}</td>
                    <td className="px-4 py-2">{t.dueDate.slice(0, 10)}</td>
                    <td
                      className={`px-4 py-2 rounded-full text-center ${
                        statusColors[t.status] || ""
                      }`}
                    >
                      {t.status}
                    </td>
                    <td
                      className={`px-4 py-2 rounded-full text-center ${
                        priorityColors[t.priority] || ""
                      }`}
                    >
                      {t.priority}
                    </td>
                    <td className="px-4 py-2">
                      {t.relatedModel} ({t.relatedTo})
                    </td>
                    <td className="px-4 py-2">
                      {t.owner?.name || t.owner?.email || "-"}
                    </td>
                    <td className="px-4 py-2 space-x-2">
                      {user?.role === "admin" && (
                        <>
                          <button
                            onClick={() => openModal(t)}
                            className="text-[#5FA8D3] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(t._id)}
                            className="text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-2 text-center text-gray-500"
                    >
                      No tasks found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {modalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg hover:shadow-2xl transition duration-300">
                <h2 className="text-xl font-bold mb-4 text-[#1B4965]">
                  {editingTask ? "Edit Task" : "New Task"}
                </h2>
                <form className="space-y-3" onSubmit={handleSubmit}>
                  <input
                    required
                    type="text"
                    placeholder="Title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  >
                    {Object.keys(statusColors).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  >
                    {Object.keys(priorityColors).map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Related To (ID)"
                    value={formData.relatedTo}
                    onChange={(e) =>
                      setFormData({ ...formData, relatedTo: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <select
                    value={formData.relatedModel}
                    onChange={(e) =>
                      setFormData({ ...formData, relatedModel: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  >
                    <option value="Lead">Lead</option>
                    <option value="Customer">Customer</option>
                  </select>
                  <div className="flex justify-end space-x-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded border hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded bg-[#5FA8D3] text-white hover:bg-[#62B6CB] transition-colors"
                    >
                      {editingTask ? "Update" : "Create"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
