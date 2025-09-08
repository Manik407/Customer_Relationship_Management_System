import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "../../context/AuthContext";
import ProtectedRoute from "../../components/ProtectedRoute";
import api from "../../lib/api";

export default function CustomerDetails() {
  const { user } = useContext(AuthContext);
  const router = useRouter();
  const { id } = router.query;
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    if (!id) return;
    const fetchCustomer = async () => {
      try {
        const res = await api.get(`/customers/${id}`);
        setCustomer(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCustomer();
  }, [id]);

  if (!customer)
    return (
      <ProtectedRoute>
        <div className="p-6">Loading...</div>
      </ProtectedRoute>
    );

  return (
    <ProtectedRoute>
      <div className="p-6 bg-gray-100 min-h-screen">
        <h1 className="text-2xl font-bold mb-4">{customer.name}</h1>
        <div className="bg-white p-6 rounded shadow space-y-2">
          <p>
            <strong>Company:</strong> {customer.company}
          </p>
          <p>
            <strong>Email:</strong> {customer.email}
          </p>
          <p>
            <strong>Phone:</strong> {customer.phone}
          </p>
          <p>
            <strong>Owner:</strong>{" "}
            {customer.ownerName || customer.owner?.name || "Unknown"}
          </p>
          <p>
            <strong>Tags:</strong> {(customer.tags || []).join(", ")}
          </p>
          <p>
            <strong>Notes:</strong>{" "}
            {(customer.notes || [])
              .slice(-5)
              .map((n) => n.text || n)
              .join(", ") || "None"}
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
