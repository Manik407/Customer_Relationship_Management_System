import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar"; // <-- Admin-only Navbar
import api from "../../lib/api";

export default function AgentsPage() {
  const { user } = useContext(AuthContext);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchAgents = async () => {
    try {
      const res = await api.get("/users");
      setAgents(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchAgents();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/auth/register", { ...formData, role: "agent" });
      setModalOpen(false);
      setFormData({ name: "", email: "", password: "" });
      fetchAgents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error creating agent");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this agent?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchAgents();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error deleting agent");
    }
  };

  if (!user) return null;

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="min-h-screen bg-[#CAE9FF]">
        {/* Navbar only for admin */}
        {user.role === "admin" && <Navbar />}

        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-[#1B4965]">Agents</h1>
            <button
              onClick={() => setModalOpen(true)}
              className="bg-[#5FA8D3] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#62B6CB] transition-colors"
            >
              + New Agent
            </button>
          </div>

          {/* Agents Table */}
          <div className="overflow-x-auto bg-white rounded-2xl shadow-lg hover:shadow-2xl transition duration-300">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-[#BEE9E8]">
                  <th className="px-4 py-2 text-[#1B4965]">Name</th>
                  <th className="px-4 py-2 text-[#1B4965]">Email</th>
                  <th className="px-4 py-2 text-[#1B4965]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-2 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : agents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-4 py-2 text-center text-gray-500"
                    >
                      No agents found
                    </td>
                  </tr>
                ) : (
                  agents.map((agent) => (
                    <tr
                      key={agent._id}
                      className="border-b hover:bg-[#62B6CB] transition-colors"
                    >
                      <td className="px-4 py-2 text-[#1B4965]">{agent.name}</td>
                      <td className="px-4 py-2 text-[#1B4965]">
                        {agent.email}
                      </td>
                      <td className="px-4 py-2 space-x-2">
                        <button
                          onClick={() => handleDelete(agent._id)}
                          className="text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {modalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg hover:shadow-2xl transition duration-300">
                <h2 className="text-xl font-bold mb-4 text-[#1B4965]">
                  New Agent
                </h2>
                <form className="space-y-3" onSubmit={handleCreate}>
                  <input
                    required
                    type="text"
                    placeholder="Name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="w-full border border-gray-300 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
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
                      Create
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
