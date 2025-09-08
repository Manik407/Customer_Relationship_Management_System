// frontend/src/pages/customers/index.jsx
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import api from "../../lib/api";

export default function CustomersPage() {
  const { user } = useContext(AuthContext);

  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    tags: "",
    owner: "", // will be set when user is available
    notes: [],
  });

  const statusColors = {
    New: "bg-[#BEE9E8] text-[#1B4965]",
    "In Progress": "bg-[#62B6CB] text-white",
    "Closed Won": "bg-[#5FA8D3] text-white",
    "Closed Lost": "bg-red-100 text-red-800",
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const res = await api.get("/customers");
      let data = res.data.data || [];
      // agents only see their customers in UI (frontend guard)
      if (user?.role === "agent") {
        data = data.filter(
          (c) => c.owner?._id === user.id || c.owner === user.id
        );
      }
      setCustomers(data);
      setFilteredCustomers(data);
    } catch (err) {
      console.error("fetchCustomers error:", err);
      alert("Failed to fetch customers. See console for details.");
    }
  };

  // Init fetch when user ready
  useEffect(() => {
    if (!user) return;
    fetchCustomers();
    // ensure form owner default is set
    setFormData((f) => ({ ...f, owner: user.id }));
  }, [user]);

  // Search filter
  useEffect(() => {
    let data = [...customers];
    if (search)
      data = data.filter(
        (c) =>
          (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
          (c.company || "").toLowerCase().includes(search.toLowerCase()) ||
          (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
          (c.phone || "").includes(search)
      );
    setFilteredCustomers(data);
  }, [search, customers]);

  // Open modal for create or edit — allow admin OR owner
  const openModal = (customer = null) => {
    // allow admin OR the resource owner to edit
    if (customer) {
      const ownerId = customer.owner?._id || customer.owner;
      const canEdit =
        user?.role === "admin" || (ownerId && ownerId === user.id);
      if (!canEdit)
        return alert("You don't have permission to edit this customer.");

      setEditingCustomer(customer);
      setFormData({
        name: customer.name || "",
        company: customer.company || "",
        email: customer.email || "",
        phone: customer.phone || "",
        tags: (customer.tags || []).join(", "),
        owner: customer.owner?._id || customer.owner || user.id,
        notes: customer.notes || [],
      });
    } else {
      // creating new customer
      setEditingCustomer(null);
      setFormData({
        name: "",
        company: "",
        email: "",
        phone: "",
        tags: "",
        owner: user?.id || "",
        notes: [],
      });
    }
    setModalOpen(true);
  };

  // Create / Update submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Build payload matching backend Customer schema
      const payload = {
        name: formData.name,
        company: formData.company,
        email: formData.email,
        phone: formData.phone,
        tags: formData.tags
          ? formData.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
        owner: formData.owner || user.id,
      };

      if (editingCustomer) {
        await api.patch(`/customers/${editingCustomer._id}`, payload);
      } else {
        await api.post("/customers", payload);
      }

      setModalOpen(false);
      await fetchCustomers();
    } catch (err) {
      console.error("Customer save error:", err.response?.data || err.message);
      const serverMessage =
        err.response?.data?.message || err.response?.data || err.message;
      alert(`Failed to save customer: ${serverMessage}`);
    }
  };

  // Delete customer (confirm + error handling)
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;
    try {
      const res = await api.delete(`/customers/${id}`);
      // if backend doesn't implement delete it might respond 404/405 — handle gracefully
      if (res.status === 200 || res.status === 204) {
        await fetchCustomers();
      } else {
        // best effort — refetch to reflect state
        await fetchCustomers();
      }
    } catch (err) {
      console.error(
        "Delete customer error:",
        err.response?.data || err.message
      );
      const serverMessage = err.response?.data?.message || err.message;
      alert(`Failed to delete customer: ${serverMessage}`);
    }
  };

  // Add note
  const handleAddNote = async (id) => {
    const note = prompt("Enter note:");
    if (!note) return;
    try {
      await api.post(`/customers/${id}/notes`, { text: note });
      await fetchCustomers();
    } catch (err) {
      console.error("Add note error:", err.response?.data || err.message);
      const serverMessage = err.response?.data?.message || err.message;
      alert(`Failed to add note: ${serverMessage}`);
    }
  };

  if (!user) return null;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-[#CAE9FF]">
        {user.role === "admin" && <Navbar />}

        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-[#1B4965]">Customers</h1>
            {user.role === "admin" && (
              <button
                onClick={() => openModal()}
                className="bg-[#5FA8D3] text-white px-4 py-2 rounded-xl font-semibold hover:bg-[#1B4965] transition-colors"
              >
                + New Customer
              </button>
            )}
          </div>

          {/* Search */}
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-[#BEE9E8] px-3 py-2 rounded w-full sm:w-1/3 focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
            />
          </div>

          {/* Customers Table */}
          <div className="overflow-x-auto bg-white rounded-2xl shadow hover:shadow-2xl transition duration-300">
            <table className="w-full table-auto border-collapse">
              <thead>
                <tr className="bg-[#BEE9E8]">
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Company</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Phone</th>
                  <th className="px-4 py-2">Owner</th>
                  <th className="px-4 py-2">Tags</th>
                  <th className="px-4 py-2">Notes</th>
                  <th className="px-4 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b hover:bg-[#CAE9FF] transition-colors"
                  >
                    <td className="px-4 py-2">{c.name}</td>
                    <td className="px-4 py-2">{c.company}</td>
                    <td className="px-4 py-2">{c.email}</td>
                    <td className="px-4 py-2">{c.phone}</td>
                    <td className="px-4 py-2">
                      {c.owner?.name || c.owner || "-"}
                    </td>
                    <td className="px-4 py-2">{(c.tags || []).join(", ")}</td>
                    <td className="px-4 py-2">
                      {(c.notes || []).slice(-5).map((n, i) => (
                        <div key={i} className="text-sm text-gray-700 border-b">
                          {n.text || n}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-2 space-x-2">
                      {(user.role === "admin" ||
                        (c.owner &&
                          (c.owner._id === user.id ||
                            c.owner === user.id))) && (
                        <>
                          <button
                            onClick={() => openModal(c)}
                            className="text-[#62B6CB] hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c._id)}
                            className="text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => handleAddNote(c._id)}
                            className="text-purple-500 hover:underline"
                          >
                            +Note
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredCustomers.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-2 text-center text-gray-500"
                    >
                      No customers found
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
                  {editingCustomer ? "Edit Customer" : "New Customer"}
                </h2>
                <form className="space-y-3" onSubmit={handleSubmit}>
                  <input
                    required
                    type="text"
                    placeholder="Name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Company"
                    value={formData.company}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    required
                    type="text"
                    placeholder="Phone"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    value={formData.tags}
                    onChange={(e) =>
                      setFormData({ ...formData, tags: e.target.value })
                    }
                    className="w-full border border-[#BEE9E8] px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-[#62B6CB]"
                  />
                  {/* owner is hidden (set by code) — you can expose it later if you want */}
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
                      className="px-4 py-2 rounded bg-[#5FA8D3] text-white hover:bg-[#1B4965] transition-colors"
                    >
                      {editingCustomer ? "Update" : "Create"}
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
