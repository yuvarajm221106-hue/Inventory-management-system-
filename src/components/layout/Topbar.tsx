import React, { useState } from "react";
import { Bell, LogOut, Menu, Search, Warehouse as WarehouseIcon } from "lucide-react";
import { useInventory } from "../../context/InventoryContext";

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const {
    user,
    logout,
    globalSearch,
    setGlobalSearch,
    warehouses,
    activeWarehouseFilter,
    setActiveWarehouseFilter,
    products,
    setActiveScreen
  } = useInventory();

  const [alertsOpen, setAlertsOpen] = useState(false);

  const alertProducts = products.filter(
    (p) => p.status === "Low Stock" || p.status === "Out of Stock"
  );

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shrink-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="relative flex-1 max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            aria-label="Global inventory search"
            placeholder="Search SKUs, barcodes, suppliers, receipts..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-[#2563EB]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden md:flex items-center gap-1.5 bg-[#F8FAFC] border border-slate-200 rounded-lg px-2.5 py-1.5">
          <WarehouseIcon className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={activeWarehouseFilter}
            onChange={(e) => setActiveWarehouseFilter(e.target.value)}
            aria-label="Filter by warehouse"
            className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Warehouses ({warehouses.length})</option>
            {warehouses.map((wh) => (
              <option key={wh.id} value={wh.id}>
                {wh.code} — {wh.city}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setAlertsOpen((o) => !o)}
            className="relative p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            aria-label="Inventory alerts"
            aria-expanded={alertsOpen}
          >
            <Bell className="w-4 h-4" />
            {alertProducts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center">
                {alertProducts.length}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-elevated z-40 overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">
                  Low Stock Alerts ({alertProducts.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    setActiveScreen("alerts");
                  }}
                  className="text-xs font-semibold text-[#2563EB] hover:text-blue-700"
                >
                  View All Alerts
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {alertProducts.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">
                    All SKUs are above reorder thresholds.
                  </p>
                ) : (
                  alertProducts.map((p) => (
                    <div key={p.id} className="px-4 py-2.5 text-xs">
                      <div className="flex items-center justify-between font-medium text-slate-800">
                        <span className="truncate">{p.name}</span>
                        <span
                          className={
                            p.status === "Out of Stock"
                              ? "text-[#DC2626] font-semibold"
                              : "text-[#F59E0B] font-semibold"
                          }
                        >
                          {p.status}
                        </span>
                      </div>
                      <div className="text-slate-500 mt-0.5 font-mono">{p.sku}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-slate-200 hidden sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">
            {user.avatarInitials}
          </div>
          <div className="hidden md:block leading-tight">
            <div className="text-xs font-semibold text-slate-900">{user.name}</div>
            <div className="text-[11px] text-slate-500">{user.role}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="p-2 rounded-lg text-slate-500 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
