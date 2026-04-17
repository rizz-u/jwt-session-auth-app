import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  LogOut, 
  LayoutDashboard, 
  Terminal, 
  ShieldAlert, 
  Settings, 
  BookOpen, 
  CheckCircle2, 
  Activity,
  User as UserIcon,
  RefreshCw,
  Clock,
  ExternalLink
} from "lucide-react";
import { motion } from "motion/react";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  const fetchData = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.get("/api/protected", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setData(res.data);
    } catch (err: any) {
      console.error("Fetch error:", err);
      const message = err.response?.status === 403 
        ? "Session expired. Please login again." 
        : err.response?.data?.message || "Failed to fetch protected data.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.removeItem("token");
    navigate("/");
  };

  if (!token) return null;

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] bg-brand-sidebar text-white flex flex-col p-6 overflow-y-auto">
        <div className="flex items-center gap-3 text-xl font-bold mb-12">
          <div className="w-8 h-8 bg-brand-primary rounded-md flex items-center justify-center text-sm">
            JS
          </div>
          <span>SecurePortal</span>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active />
          <NavItem icon={<Terminal size={18} />} label="API Explorer" />
          <NavItem icon={<ShieldAlert size={18} />} label="Security Logs" />
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div className="mt-auto">
          <NavItem icon={<BookOpen size={18} />} label="Documentation" />
        </div>
      </aside>

      {/* Main Layout */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-18 bg-white border-b border-brand-border flex items-center justify-between px-8 shrink-0">
          <div>
            <span className="bg-[#c6f6d5] text-[#22543d] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-600 rounded-full"></span>
              JWT Session Active
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-semibold text-sm">admin_user</div>
              <div className="text-[11px] text-brand-muted uppercase font-medium tracking-wider">ID: 884291</div>
            </div>
            <div className="w-9 h-9 bg-[#cbd5e0] rounded-full flex items-center justify-center font-bold text-brand-text">
              A
            </div>
            <button 
              onClick={logout}
              className="ml-4 px-5 py-2 bg-white text-[#c53030] border border-[#feb2b2] rounded-lg font-bold text-sm hover:bg-[#fff5f5] transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-8 grid grid-cols-1 xl:grid-cols-3 gap-6 overflow-y-auto bg-brand-bg">
          {/* Main Panel */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white rounded-xl border border-brand-border flex flex-col shadow-sm">
              <div className="p-6 border-b border-brand-border flex justify-between items-center">
                <h2 className="text-base font-semibold text-brand-sidebar">Protected Resource Data</h2>
                <button 
                  onClick={fetchData}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-[#edf2f7] text-[#4a5568] rounded-lg font-bold text-sm hover:opacity-80 transition-opacity disabled:opacity-50"
                >
                  {loading ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                  Refresh Sync
                </button>
              </div>

              {/* Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#f8fafc]">
                      <th className="text-left px-6 py-3 text-[11px] uppercase tracking-wider text-brand-muted font-bold border-b border-brand-border">Endpoint</th>
                      <th className="text-left px-6 py-3 text-[11px] uppercase tracking-wider text-brand-muted font-bold border-b border-brand-border">Status</th>
                      <th className="text-left px-6 py-3 text-[11px] uppercase tracking-wider text-brand-muted font-bold border-b border-brand-border">Latency</th>
                      <th className="text-left px-6 py-3 text-[11px] uppercase tracking-wider text-brand-muted font-bold border-b border-brand-border">Last Accessed</th>
                    </tr>
                  </thead>
                  <tbody>
                    <TableRow 
                      endpoint="/api/v1/protected" 
                      status={data ? "200 OK" : loading ? "Loading..." : error ? "403 Forbidden" : "Pending"}
                      latency={loading ? "---" : "42ms"}
                      time="Just now"
                      isSuccess={!!data}
                      isError={!!error}
                    />
                    <TableRow endpoint="/api/v1/user/profile" status="200 OK" latency="128ms" time="2 mins ago" />
                    <TableRow endpoint="/api/v1/reports/q4" status="200 OK" latency="310ms" time="15 mins ago" />
                    <TableRow endpoint="/api/v1/admin/config" status="403 Forbidden" latency="12ms" time="1 hour ago" isError />
                  </tbody>
                </table>
              </div>

              {/* Status Message */}
              <div className="p-6">
                <div className="bg-[#ebf8ff] p-4 rounded-lg border border-[#bee3f8]">
                  <p className="text-sm text-[#2c5282] leading-relaxed">
                    <strong>Server Response:</strong> {loading ? "Communicating with authorization server..." : data ? `"${data.message} Welcome, ${data.user.username}. All session activity is logged."` : error ? `Error: ${error}` : "No data has been fetched during this session. Use 'Refresh Sync' to authorize."}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-white border border-brand-border rounded-xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-muted">Active Sessions</span>
                  <Activity size={16} className="text-brand-primary" />
                </div>
                <div className="text-2xl font-bold">1</div>
                <div className="text-xs text-brand-muted mt-1 uppercase font-semibold">User: admin_user</div>
              </div>
              <div className="p-6 bg-white border border-brand-border rounded-xl shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-muted">Security Level</span>
                  <ShieldAlert size={16} className="text-orange-500" />
                </div>
                <div className="text-2xl font-bold">Tier-3</div>
                <div className="text-xs text-brand-muted mt-1 uppercase font-semibold">Administrator Access</div>
              </div>
            </div>
          </div>

          {/* Sidebar Area Panels */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-brand-border flex flex-col shadow-sm">
              <div className="p-5 border-b border-brand-border">
                <h2 className="text-base font-semibold text-brand-sidebar">Session Debugger</h2>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="text-[10px] uppercase font-bold text-brand-muted block mb-2 tracking-widest">Stored JWT (sessionStorage)</label>
                  <div className="bg-brand-sidebar text-[#63b3ed] p-4 rounded-lg font-mono text-[13px] break-all leading-relaxed overflow-y-auto max-h-[120px]">
                    {token}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-brand-muted block mb-2 tracking-widest">Request Headers</label>
                  <div className="bg-[#f8fafc] border border-brand-border p-4 rounded-lg font-mono text-[13px]">
                    <div className="mb-2"><span className="text-brand-muted font-bold">GET</span> /api/protected</div>
                    <div className="text-brand-primary">Host: {window.location.host}</div>
                    <div className="text-[#c05621] truncate">Authorization: Bearer [TOKEN]</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-brand-border">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium">Session Expiry</span>
                    <span className="text-sm font-bold">44:12</span>
                  </div>
                  <div className="w-full h-2 bg-[#edf2f7] rounded-full overflow-hidden">
                    <div className="w-3/4 h-full bg-brand-primary rounded-full"></div>
                  </div>
                </div>
                
                <button className="w-full flex items-center justify-center gap-2 py-3 bg-[#edf2f7] text-[#4a5568] rounded-lg font-bold text-sm hover:opacity-80 transition-opacity">
                  <ExternalLink size={14} />
                  View Raw JSON
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div className={`
      flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-sm transition-colors
      ${active ? 'bg-brand-sidebar-active text-white' : 'text-[#a0aec0] hover:bg-brand-sidebar-active/50 hover:text-white'}
    `}>
      {icon}
      <span className="font-medium">{label}</span>
    </div>
  );
}

function TableRow({ endpoint, status, latency, time, isSuccess = false, isError = false }: { 
  endpoint: string, status: string, latency: string, time: string, isSuccess?: boolean, isError?: boolean 
}) {
  const statusColor = isSuccess ? 'text-[#38a169]' : isError ? 'text-[#e53e3e]' : 'text-brand-text';
  return (
    <tr className="border-b border-gray-50 last:border-0">
      <td className="px-6 py-4 text-sm font-medium">{endpoint}</td>
      <td className={`px-6 py-4 text-sm font-bold ${statusColor}`}>{status}</td>
      <td className="px-6 py-4 text-sm text-[#718096]">{latency}</td>
      <td className="px-6 py-4 text-sm text-[#718096]">{time}</td>
    </tr>
  );
}
