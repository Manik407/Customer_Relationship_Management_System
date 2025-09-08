import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";
import api from "../lib/api";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { FaUsers, FaTasks, FaChartLine } from "react-icons/fa";
import Link from "next/link";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title);

export default function Dashboard() {
  const { user } = useContext(AuthContext);

  const [leadStats, setLeadStats] = useState({});
  const [customersCount, setCustomersCount] = useState(0);
  const [agentsCount, setAgentsCount] = useState(0);
  const [tasksCount, setTasksCount] = useState(0); // ✅ tasks count
  const [myTasks, setMyTasks] = useState([]);
  const [leadChart, setLeadChart] = useState({ labels: [], values: [] });
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsRes, customersRes, tasksRes, agentsRes, activityRes] =
          await Promise.all([
            api.get("/leads"),
            api.get("/customers"),
            api.get("/tasks"),
            api.get("/users"),
            api.get("/activity?limit=10"),
          ]);

        if (user.role === "admin") {
          const stats = {};
          leadsRes.data.data.forEach((l) => {
            stats[l.status] = (stats[l.status] || 0) + 1;
          });
          setLeadStats(stats);

          setCustomersCount(customersRes.data.data.length);
          setTasksCount(tasksRes.data.data.length); // ✅ total tasks count

          const agentsOnly = agentsRes.data.data.filter(
            (a) => a.role === "agent"
          );
          setAgentsCount(agentsOnly.length);

          const last14 = [...Array(14)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (13 - i));
            return d.toISOString().slice(0, 10);
          });
          const values = last14.map(
            (d) =>
              leadsRes.data.data.filter((l) => l.createdAt.slice(0, 10) === d)
                .length
          );
          setLeadChart({ labels: last14, values });

          setActivities(activityRes.data.data || []);
        } else {
          setActivities(
            (activityRes.data.data || []).filter((a) => a.user?._id === user.id)
          );
        }

        const my = tasksRes.data.data.filter(
          (t) => t.owner?._id === user?.id && t.status !== "Done"
        );
        setMyTasks(my);
      } catch (err) {
        console.error(err);
      }
    };
    if (user) fetchData();
  }, [user]);

  if (!user) return null;

  return (
    <ProtectedRoute>
      <div className="p-6 bg-[#CAE9FF] min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-[#1B4965]">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
          {user.role === "admin" && (
            <>
              <Link href="/leads">
                <div className="bg-gradient-to-r from-[#BEE9E8] to-[#62B6CB] p-4 rounded-2xl shadow-md flex items-center space-x-3 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl">
                  <FaChartLine className="text-[#1B4965] text-2xl" />
                  <div>
                    <p className="text-[#1B4965]">Leads</p>
                    <p className="text-2xl font-bold">
                      {Object.values(leadStats).reduce((a, b) => a + b, 0)}
                    </p>
                  </div>
                </div>
              </Link>

              <Link href="/customers">
                <div className="bg-gradient-to-r from-[#62B6CB] to-[#5FA8D3] p-4 rounded-2xl shadow-md flex items-center space-x-3 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl">
                  <FaUsers className="text-[#CAE9FF] text-2xl" />
                  <div>
                    <p className="text-[#CAE9FF]">Customers</p>
                    <p className="text-2xl font-bold">{customersCount}</p>
                  </div>
                </div>
              </Link>

              <Link href="/agents">
                <div className="bg-gradient-to-r from-[#5FA8D3] to-[#1B4965] p-4 rounded-2xl shadow-md flex items-center space-x-3 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl">
                  <FaUsers className="text-[#CAE9FF] text-2xl" />
                  <div>
                    <p className="text-[#CAE9FF]">Agents</p>
                    <p className="text-2xl font-bold">{agentsCount}</p>
                  </div>
                </div>
              </Link>

              <Link href="/tasks">
                <div className="bg-gradient-to-r from-[#1B4965] to-[#3B6D85] p-4 rounded-2xl shadow-md flex items-center space-x-3 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl">
                  <FaTasks className="text-[#CAE9FF] text-2xl" />
                  <div>
                    <p className="text-[#CAE9FF]">Tasks</p>
                    <p className="text-2xl font-bold">{tasksCount}</p>
                  </div>
                </div>
              </Link>
            </>
          )}

          {/* My Open Tasks (for all users) */}
          <Link href="/tasks">
            <div className="bg-gradient-to-r from-[#1B4965] to-[#3B6D85] p-4 rounded-2xl shadow-md flex items-center space-x-3 cursor-pointer transform transition duration-300 hover:scale-105 hover:shadow-xl">
              <FaTasks className="text-[#CAE9FF] text-2xl" />
              <div>
                <p className="text-[#CAE9FF]">My Open Tasks</p>
                <p className="text-2xl font-bold">{myTasks.length}</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Chart */}
        {user.role === "admin" && (
          <div className="bg-white p-6 rounded-2xl shadow-md mb-6 transform transition duration-300 hover:scale-105 hover:shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-[#1B4965]">
              Leads Created (Last 14 Days)
            </h2>
            <Line
              data={{
                labels: leadChart.labels,
                datasets: [
                  {
                    label: "Leads",
                    data: leadChart.values,
                    borderColor: "#1B4965",
                    backgroundColor: "rgba(27,73,101,0.3)",
                    tension: 0.4,
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  y: {
                    ticks: { color: "#1B4965" },
                    grid: { color: "#BEE9E8" },
                  },
                  x: {
                    ticks: { color: "#1B4965" },
                    grid: { color: "#BEE9E8" },
                  },
                },
              }}
            />
          </div>
        )}

        {/* Recent Activity */}
        <div className="bg-white p-4 rounded-2xl shadow-md transform transition duration-300 hover:scale-105 hover:shadow-xl">
          <h2 className="text-xl font-bold mb-4 text-[#1B4965]">
            Recent Activity
          </h2>
          <ul className="divide-y divide-[#BEE9E8]">
            {activities.length > 0 ? (
              activities.map((a) => (
                <li key={a._id} className="py-2">
                  <p className="text-[#1B4965]">{a.message}</p>
                  <p className="text-sm text-[#5FA8D3]">
                    {new Date(a.createdAt).toLocaleString()}
                  </p>
                </li>
              ))
            ) : (
              <p className="text-[#1B4965]">No recent activity</p>
            )}
          </ul>
        </div>
      </div>
    </ProtectedRoute>
  );
}
