import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import api from "../../lib/api";

export default function LeadDetails() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const { id } = router.query;

  const [lead, setLead] = useState(null);

  useEffect(() => {
    if (!id) return;
    const fetchLead = async () => {
      try {
        const res = await api.get(`/leads/${id}`);
        setLead(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLead();
  }, [id]);

  if (!lead)
    return (
      <ProtectedRoute>
        <div className="p-6">Loading...</div>
      </ProtectedRoute>
    );

  return (
    <ProtectedRoute>
      <div className="p-6 bg-gray-100 min-h-screen">
        <h1 className="text-2xl font-bold mb-4">{lead.name}</h1>
        <div className="bg-white p-6 rounded shadow space-y-2">
          <p>
            <strong>Email:</strong> {lead.email}
          </p>
          <p>
            <strong>Phone:</strong> {lead.phone}
          </p>
          <p>
            <strong>Status:</strong> {lead.status}
          </p>
          <p>
            <strong>Source:</strong> {lead.source}
          </p>
          <p>
            <strong>Assigned Agent:</strong>{" "}
            {lead.assignedAgentName || "Unassigned"}
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
