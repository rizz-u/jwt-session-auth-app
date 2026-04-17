import React, { useState } from "react";
import axios from "axios";
import { Lock, User, AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await axios.post("/api/login", { username, password });
      
      if (res.data.token) {
        sessionStorage.setItem("token", res.data.token);
        navigate("/dashboard");
      }
    } catch (err: any) {
      console.error("Login error:", err);
      const message = err.response?.data?.message || "An error occurred during login. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-brand-bg">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-xl shadow-sm border border-brand-border p-8 md:p-10"
      >
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center text-white">
            <ShieldCheck size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-brand-sidebar leading-tight">SecurePortal</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-muted">Auth System</span>
          </div>
        </div>

        <div className="mb-8">
          <h1 className="text-xl font-bold text-brand-sidebar">Sign In</h1>
          <p className="text-sm text-brand-muted mt-1">Authorized access only. Use your system credentials.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-lg text-[#c53030] text-sm"
            >
              <AlertCircle size={18} className="shrink-0" />
              <span className="font-medium">{error}</span>
            </motion.div>
          )}

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-brand-muted ml-1">Username</label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="system_admin"
                required
                className="w-full pl-11 pr-4 py-3 bg-[#f8fafc] border border-brand-border rounded-lg focus:bg-white focus:border-brand-primary outline-none transition-all text-sm font-medium"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-brand-muted ml-1">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-muted" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-11 pr-4 py-3 bg-[#f8fafc] border border-brand-border rounded-lg focus:bg-white focus:border-brand-primary outline-none transition-all text-sm font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-brand-primary text-white rounded-lg font-bold text-sm hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 mt-4"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              "Access Dashboard"
            )}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-brand-border text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-50 border border-yellow-200 rounded-md text-[10px] font-bold text-yellow-800 uppercase tracking-widest">
            <Lock size={10} />
            Encrypted Session
          </div>
          <p className="mt-4 text-[11px] text-brand-muted leading-relaxed">
            By signing in, you agree to the system's security protocols and session monitoring policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
