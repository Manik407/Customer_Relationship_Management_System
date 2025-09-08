// components/Navbar.jsx
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Link from "next/link";
import {
  FaHome,
  FaChartLine,
  FaUsers,
  FaTasks,
  FaBuilding,
} from "react-icons/fa";

export default function Navbar() {
  const { user } = useContext(AuthContext);

  // Only render if user exists AND is admin
  if (!user || user.role !== "admin") return null;

  return (
    <nav className="bg-white/30 backdrop-blur-md shadow-md flex items-center px-6 py-3 sticky top-0 z-50 md:hidden">
      <div className="flex items-center space-x-6">
        <Link
          href="/dashboard"
          className="text-[#1B4965] text-2xl hover:text-[#62B6CB]"
        >
          <FaHome />
        </Link>
        <Link
          href="/leads"
          className="text-[#1B4965] text-2xl hover:text-[#62B6CB]"
        >
          <FaChartLine />
        </Link>
        <Link
          href="/customers"
          className="text-[#1B4965] text-2xl hover:text-[#62B6CB]"
        >
          <FaUsers />
        </Link>
        <Link
          href="/tasks"
          className="text-[#1B4965] text-2xl hover:text-[#62B6CB]"
        >
          <FaTasks />
        </Link>
        <a
          href="https://www.xrealty.ae/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1B4965] text-2xl hover:text-[#62B6CB]"
        >
          <FaBuilding />
        </a>
      </div>
    </nav>
  );
}
