import { useContext, useEffect } from "react";
import { useRouter } from "next/router";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, roles = [] }) {
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    // Wait until loading finishes
    if (!loading) {
      // Not logged in
      if (user === false) {
        router.push("/login");
      }
      // Logged in but role not allowed
      else if (roles.length && !roles.includes(user.role)) {
        router.push("/unauthorized"); // optional page
      }
    }
  }, [user, loading, roles]);

  // Show loading until user is determined
  if (loading || user === null) return <div className="p-6">Loading...</div>;

  // Role check
  if (roles.length && !roles.includes(user.role)) return null;

  return children;
}
