import React, { useState } from "react";
import { ArrowRight, Boxes, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { DEMO_USER } from "../data/mockData";
import { Button } from "../components/ui/Button";

export const LoginPage: React.FC = () => {
  const { login } = useInventory();
  const [email, setEmail] = useState(DEMO_USER.email);
  const [password, setPassword] = useState("StockFlow2026!");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setError("");
    login(email);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Deep Navy Brand Panel */}
      <div className="lg:w-[46%] bg-[#0F172A] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 22%, #2563EB 0%, transparent 45%), radial-gradient(circle at 85% 80%, #1D4ED8 0%, transparent 40%)"
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-md">
            <Boxes className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">StockFlow</span>
            <span className="block text-[11px] uppercase tracking-widest text-blue-300 font-semibold">
              Inventory Management System
            </span>
          </div>
        </div>

        <div className="relative z-10 my-10 lg:my-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-xs font-medium text-blue-200 mb-5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            Enterprise Multi-Warehouse Suite
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Precision stock control across every warehouse.
          </h1>
          <p className="text-slate-300 mt-4 text-sm sm:text-base leading-relaxed max-w-md">
            Unify SKU catalogs, barcode scanning, purchase receipts, supplier management, inter-site transfers, and cycle counts in one cohesive SaaS console.
          </p>

          <div className="mt-8 space-y-3 text-sm text-slate-200">
            {[
              "Real-time stock visibility across 4 regional distribution hubs",
              "Unified transaction ledger, stock issues & cycle count reconciliation",
              "Actionable reorder alerts, supplier tracking & valuation analytics"
            ].map((point) => (
              <div key={point} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4 pt-6 border-t border-slate-800 text-xs">
          <div>
            <div className="text-lg font-bold text-white">99.6%</div>
            <div className="text-slate-400">Cycle Accuracy</div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">12 Modules</div>
            <div className="text-slate-400">Full IMS Suite</div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">4 Hubs</div>
            <div className="text-slate-400">Active Depots</div>
          </div>
        </div>
      </div>

      {/* Right White Sign-In Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-elevated p-7 sm:p-9">
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Sign in to StockFlow
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Access your operations dashboard and inventory controls.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="loginEmail" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="loginEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="loginPassword" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <span className="text-xs font-medium text-[#2563EB]">
                  Demo pre-filled
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Keep session active
              </label>
              <span className="text-slate-400">Role: Enterprise Admin</span>
            </div>

            {error && (
              <div role="alert" className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            <Button type="submit" size="lg" className="w-full mt-2">
              <span>Sign in to StockFlow</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between gap-3 bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-3">
              <div className="text-xs">
                <div className="font-semibold text-slate-800">Frontend Evaluation Account</div>
                <div className="text-slate-500 mt-0.5">{DEMO_USER.email}</div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => login(DEMO_USER.email)}
              >
                One-Click Demo
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
