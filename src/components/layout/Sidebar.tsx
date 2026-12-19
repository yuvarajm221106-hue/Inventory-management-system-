import React from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  ReceiptText,
  Settings,
  SlidersHorizontal,
  Truck,
  Users,
  Warehouse as WarehouseIcon,
  X
} from "lucide-react";
import { ScreenId } from "../../types/inventory";
import { useInventory } from "../../context/InventoryContext";

interface NavGroup {
  label: string;
  items: { id: ScreenId; label: string; icon: React.ReactNode }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
      { id: "alerts", label: "Low-Stock Alerts", icon: <AlertTriangle className="w-4 h-4 shrink-0" /> }
    ]
  },
  {
    label: "Catalog & Network",
    items: [
      { id: "products", label: "Products", icon: <Package className="w-4 h-4 shrink-0" /> },
      { id: "catalog", label: "Barcode Catalog", icon: <QrCode className="w-4 h-4 shrink-0" /> },
      { id: "receipts", label: "Purchases", icon: <ReceiptText className="w-4 h-4 shrink-0" /> },
      { id: "suppliers", label: "Suppliers", icon: <Truck className="w-4 h-4 shrink-0" /> },
      { id: "warehouses", label: "Warehouses", icon: <WarehouseIcon className="w-4 h-4 shrink-0" /> }
    ]
  },
  {
    label: "Inventory Operations",
    items: [
      { id: "transfers", label: "Stock Transfers", icon: <ArrowLeftRight className="w-4 h-4 shrink-0" /> },
      { id: "adjustments", label: "Stock Adjustments", icon: <SlidersHorizontal className="w-4 h-4 shrink-0" /> },
      { id: "cycle-counts", label: "Cycle Counts", icon: <ClipboardCheck className="w-4 h-4 shrink-0" /> }
    ]
  },
  {
    label: "Analytics & Admin",
    items: [
      { id: "reports", label: "Reports", icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
      { id: "users", label: "User Management", icon: <Users className="w-4 h-4 shrink-0" /> },
      { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4 shrink-0" /> }
    ]
  }
];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse
}) => {
  const { activeScreen, setActiveScreen, products, settings } = useInventory();
  const lowStockCount = products.filter(
    (p) => p.status === "Low Stock" || p.status === "Out of Stock"
  ).length;

  const handleNav = (id: ScreenId) => {
    setActiveScreen(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-50 bg-[#0F172A] text-white flex flex-col border-r border-slate-800 transition-all duration-200 lg:static lg:translate-x-0 ${
          collapsed ? "lg:w-[76px]" : "lg:w-64"
        } w-64 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-sm shrink-0">
              <Boxes className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <span className="font-bold text-base tracking-tight text-white">StockFlow</span>
                <span className="block text-[10px] uppercase tracking-widest text-blue-300 font-semibold">
                  Enterprise IMS
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  {group.label}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleNav(item.id)}
                      className={`w-full flex items-center ${
                        collapsed ? "justify-center px-2" : "justify-between px-3"
                      } gap-2.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-[#2563EB] text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        {item.icon}
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.id === "alerts" && lowStockCount > 0 && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-[#F59E0B]/20 text-amber-300"
                          }`}
                        >
                          {lowStockCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-800 shrink-0">
          {collapsed ? (
            <div
              className="w-10 h-10 mx-auto rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-blue-300"
              title={settings.organizationName}
            >
              SF
            </div>
          ) : (
            <div className="rounded-xl bg-slate-800/70 border border-slate-700/80 p-3">
              <div className="flex items-center justify-between text-xs font-medium text-slate-200">
                <span className="truncate">{settings.organizationName}</span>
                <span className="w-2 h-2 rounded-full bg-[#16A34A] shrink-0" title="System Ready" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {settings.currency} · {settings.valuationMethod}
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
