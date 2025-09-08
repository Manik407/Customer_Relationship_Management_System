// pages/agents/[id].jsx
import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import api from "../../lib/api";

export default function AgentDetails() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const { id } = router.query;

  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAgent = async () => {
    try {
      const res = await api.get(`/users/${id}`);
      setAgent(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching agent details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchAgent();
  }, [id]);

  if (!user) return null;

  if (loading) {
    return (
      <ProtectedRoute roles={["admin"]}>
        <div className="p-6">Loading...</div>
      </ProtectedRoute>
    );
  }

  if (!agent) {
    return (
      <ProtectedRoute roles={["admin"]}>
        <div className="p-6 text-red-500">Agent not found.</div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="p-6 bg-gray-100 min-h-screen">
        <h1 className="text-2xl font-bold mb-4">{agent.name}</h1>
        <div className="bg-white p-6 rounded shadow space-y-2">
          <p>
            <strong>Email:</strong> {agent.email}
          </p>
          <p>
            <strong>Role:</strong> {agent.role || "Agent"}
          </p>
          <p>
            <strong>Created At:</strong>{" "}
            {new Date(agent.createdAt).toLocaleDateString()}
          </p>
          <p>
            <strong>Last Updated:</strong>{" "}
            {new Date(agent.updatedAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
