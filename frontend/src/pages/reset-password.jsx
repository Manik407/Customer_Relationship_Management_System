import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import api from "../lib/api";

export default function ResetPassword() {
  const router = useRouter();
  const { token } = router.query;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    try {
      const res = await api.post("/auth/reset-password", {
        token,
        newPassword: password,
      });
      setMessage(res.data.message || "Password updated successfully");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage:
          "linear-gradient(rgba(27,73,101,0.8), rgba(27,73,101,0.8)), url('https://images.unsplash.com/photo-1505842465776-3acb77bb8d93?auto=format&fit=crop&w=1350&q=80')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Floating shapes */}
      <div className="absolute w-80 h-80 bg-[#62B6CB] rounded-full opacity-30 animate-float-slow -top-24 -left-20 blur-2xl"></div>
      <div className="absolute w-96 h-96 bg-[#5FA8D3] rounded-full opacity-30 animate-float-slower -bottom-32 -right-28 blur-2xl"></div>

      <div
        className={`relative w-full max-w-md p-8 transform transition-all duration-700 ${
          animate ? "scale-100 opacity-100" : "scale-90 opacity-0"
        }`}
      >
        <div
          className="relative px-8 py-10 bg-white rounded-2xl shadow-2xl border border-[#E0EEF5]
                        transform transition-all duration-500 hover:scale-105 hover:shadow-3xl"
        >
          <h1 className="text-3xl font-bold text-[#1B4965] mb-2 text-center">
            Reset Password
          </h1>
          <p className="text-center text-[#5FA8D3] mb-6">
            Enter your new password
          </p>
          {message && (
            <p className="text-green-600 mb-4 text-center">{message}</p>
          )}
          {error && <p className="text-red-500 mb-4 text-center">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New Password"
                required
                className="peer h-12 w-full px-3 border-b-2 border-[#62B6CB] text-[#1B4965] placeholder-transparent focus:outline-none focus:border-[#1B4965] transition-all duration-300"
              />
              <label
                htmlFor="password"
                className="absolute left-3 -top-3 text-[#5FA8D3] text-sm transition-all duration-300 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-[#1B4965] peer-focus:text-sm"
              >
                New Password
              </label>
            </div>

            <div className="relative">
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Confirm New Password"
                required
                className="peer h-12 w-full px-3 border-b-2 border-[#62B6CB] text-[#1B4965] placeholder-transparent focus:outline-none focus:border-[#1B4965] transition-all duration-300"
              />
              <label
                htmlFor="confirm"
                className="absolute left-3 -top-3 text-[#5FA8D3] text-sm transition-all duration-300 peer-placeholder-shown:text-base peer-placeholder-shown:text-gray-400 peer-placeholder-shown:top-3 peer-focus:-top-3 peer-focus:text-[#1B4965] peer-focus:text-sm"
              >
                Confirm New Password
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-md bg-[#1B4965] text-white font-semibold shadow-md
                         hover:bg-[#62B6CB] hover:text-[#1B4965] transform hover:-translate-y-1 hover:scale-105
                         transition-all duration-300"
            >
              Reset Password
            </button>
          </form>

          <div className="mt-6 text-center">
            <a
              href="/login"
              className="text-sm text-[#5FA8D3] hover:text-[#1B4965] transition"
            >
              Back to Login
            </a>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes floatSlow {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        @keyframes floatSlower {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-float-slow {
          animation: floatSlow 6s ease-in-out infinite;
        }
        .animate-float-slower {
          animation: floatSlower 10s ease-in-out infinite;
        }
        .hover\\:shadow-3xl:hover {
          box-shadow: 0 20px 45px rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </div>
  );
}
