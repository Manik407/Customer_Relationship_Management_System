import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import api from "../../lib/api";

export default function LeadsPage() {
  const { user } = useContext(AuthContext);

  // Component State
  const [leads, setLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    status: "New",
    source: "",
    assignedAgent: "",
  });

  // Fetch leads from the API
  const fetchLeads = async () => {
    try {
      const res = await api.get("/leads");
      let data = res.data.data;
      // If the user is an agent, only show leads assigned to them
      if (user?.role === "agent") {
        data = data.filter((l) => l.assignedAgent?._id === user.id);
      }
      setLeads(data);
    } catch (err) {
      console.error("Fetch leads failed:", err);
      alert("Error: Failed to fetch leads.");
    }
  };

  // Initial fetch when the component mounts or user changes
  useEffect(() => {
    if (user) {
      fetchLeads();
    }
  }, [user]);

  // Apply search and status filters whenever they or the leads list change
  useEffect(() => {
    let data = [...leads];
    if (statusFilter) {
      data = data.filter((l) => l.status === statusFilter);
    }
    if (search) {
      data = data.filter(
        (l) =>
          l.name.toLowerCase().includes(search.toLowerCase()) ||
          l.email.toLowerCase().includes(search.toLowerCase()) ||
          l.phone.includes(search)
      );
    }
    setFilteredLeads(data);
  }, [statusFilter, search, leads]);

  // Open the create/edit modal
  const openModal = (lead = null) => {
    // Only admins can open the modal to edit/create
    if (user?.role !== "admin") return;

    if (lead) {
      // Editing an existing lead
      setEditingLead(lead);
      setFormData({
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        status: lead.status,
        source: lead.source,
        assignedAgent: lead.assignedAgent?._id || "",
      });
    } else {
      // Creating a new lead
      setEditingLead(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        status: "New",
        source: "",
        assignedAgent: "",
      });
    }
    setModalOpen(true);
  };

  // Handle form submission for creating or updating a lead
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Create a safe payload: remove empty assignedAgent to avoid backend errors
      const payload = { ...formData };
      if (!payload.assignedAgent || payload.assignedAgent.trim() === "") {
        delete payload.assignedAgent;
      }

      if (editingLead) {
        await api.patch(`/leads/${editingLead._id}`, payload);
      } else {
        await api.post("/leads", payload);
      }

      setModalOpen(false);
      fetchLeads(); // Refresh the list to show changes
    } catch (err) {
      console.error("Create/Update lead failed:", err);
      const msg = err?.response?.data?.message || "An unknown error occurred.";
      alert("Error: " + msg);
    }
  };

  // Handle lead deletion (archive)
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to archive this lead?")) {
      try {
        await api.delete(`/leads/${id}`);
        fetchLeads(); // Refresh the list
      } catch (err) {
        console.error("Archive lead failed:", err);
        alert("Error: Could not archive lead.");
      }
    }
  };

  // Handle converting a lead to a customer
  const handleConvert = async (id) => {
    if (window.confirm("Convert this lead to a customer?")) {
      try {
        await api.post(`/leads/${id}/convert`);
        alert("Lead successfully converted!");
        fetchLeads(); // Refresh the list
      } catch (err) {
        console.error("Convert lead failed:", err);
        alert("Error: Could not convert lead.");
      }
    }
  };

  const statusColors = {
    New: "bg-blue-100 text-blue-800",
    Contacted: "bg-yellow-100 text-yellow-800",
    Qualified: "bg-purple-100 text-purple-800",
    "Proposal Sent": "bg-indigo-100 text-indigo-800",
    "Closed Won": "bg-green-100 text-green-800",
    "Closed Lost": "bg-red-100 text-red-800",
  };

  if (!user) return <div className="text-center p-8">Loading...</div>;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#CAE9FF]">
        {user.role === "admin" && <Navbar />}

        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-[#1B4965]">Leads</h1>
            {user.role === "admin" && (
              <button
                onClick={() => openModal()}
                className="bg-[#5FA8D3] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#1B4965] transition-colors"
              >
                + New Lead
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-[#BEE9E8] px-3 py-2 rounded w-full sm:w-1/3 focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-[#BEE9E8] px-3 py-2 rounded w-full sm:w-1/4 focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
            >
              <option value="">All Status</option>
              {Object.keys(statusColors).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Leads Table */}
          <div className="overflow-x-auto bg-white rounded-2xl shadow hover:shadow-2xl transition duration-300">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-[#BEE9E8] text-left">
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Phone</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Source</th>
                  <th className="px-4 py-2">Assigned Agent</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-b hover:bg-[#CAE9FF] transition-colors"
                  >
                    <td className="px-4 py-2">{lead.name}</td>
                    <td className="px-4 py-2">{lead.email}</td>
                    <td className="px-4 py-2">{lead.phone}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`px-2 py-1 text-sm font-medium rounded-full ${
                          statusColors[lead.status] ||
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-4 py-2">{lead.source}</td>
                    <td className="px-4 py-2">
                      {lead.assignedAgent?.name || "-"}
                    </td>
                    <td className="px-4 py-2 space-x-2 whitespace-nowrap">
                      {(user.role === "admin" ||
                        lead.assignedAgent?._id === user.id) && (
                        <>
                          <button
                            onClick={() => openModal(lead)}
                            className="text-[#62B6CB] hover:underline disabled:text-gray-400"
                            disabled={user.role !== "admin"}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(lead._id)}
                            className="text-red-500 hover:underline"
                          >
                            Archive
                          </button>
                          <button
                            onClick={() => handleConvert(lead._id)}
                            className="text-[#5FA8D3] hover:underline"
                          >
                            Convert
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredLeads.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-gray-500"
                    >
                      No leads found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Modal */}
          {modalOpen && user.role === "admin" && (
            <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg">
                <h2 className="text-xl font-bold mb-4 text-[#1B4965]">
                  {editingLead ? "Edit Lead" : "New Lead"}
                </h2>
                <form className="space-y-3" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    placeholder="Name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    type="text"
                    placeholder="Source"
                    value={formData.source}
                    onChange={(e) =>
                      setFormData({ ...formData, source: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  >
                    {Object.keys(statusColors).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Assigned Agent ID (Optional)"
                    value={formData.assignedAgent}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        assignedAgent: e.target.value,
                      })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <div className="flex justify-end space-x-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="px-4 py-2 rounded border hover:bg-gray-100 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded bg-[#5FA8D3] text-white hover:bg-[#1B4965] transition-colors"
                    >
                      {editingLead ? "Update" : "Create"}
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
