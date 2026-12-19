import React, { useState } from "react";
import { InventoryProvider, useInventory } from "./context/InventoryContext";
import { Sidebar } from "./components/layout/Sidebar";
import { Topbar } from "./components/layout/Topbar";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProductsPage } from "./pages/ProductsPage";
import { AlertsPage } from "./pages/AlertsPage";
import { SkuCatalogPage } from "./pages/SkuCatalogPage";
import { ReceiptsPage } from "./pages/ReceiptsPage";
import { SuppliersPage } from "./pages/SuppliersPage";
import { WarehousesPage } from "./pages/WarehousesPage";
import { TransfersPage } from "./pages/TransfersPage";
import { AdjustmentsPage } from "./pages/AdjustmentsPage";
import { CycleCountsPage } from "./pages/CycleCountsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { UsersPage } from "./pages/UsersPage";
import { SettingsPage } from "./pages/SettingsPage";

const AppShell: React.FC = () => {
  const { isAuthenticated, activeScreen, toasts } = useInventory();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastStack toasts={toasts} />
      </>
    );
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case "dashboard":
        return <DashboardPage />;
      case "products":
        return <ProductsPage />;
      case "alerts":
        return <AlertsPage />;
      case "catalog":
        return <SkuCatalogPage />;
      case "receipts":
        return <ReceiptsPage />;
      case "suppliers":
        return <SuppliersPage />;
      case "warehouses":
        return <WarehousesPage />;
      case "transfers":
        return <TransfersPage />;
      case "adjustments":
        return <AdjustmentsPage />;
      case "cycle-counts":
        return <CycleCountsPage />;
      case "reports":
        return <ReportsPage />;
      case "users":
        return <UsersPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {renderScreen()}
        </main>
      </div>

      <ToastStack toasts={toasts} />
    </div>
  );
};

const ToastStack: React.FC<{ toasts: { id: string; text: string; tone?: "default" | "error" }[] }> = ({
  toasts
}) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`text-xs font-medium px-4 py-2.5 rounded-lg shadow-elevated border animate-fade-in ${
            t.tone === "error"
              ? "bg-[#DC2626] text-white border-red-700"
              : "bg-[#0F172A] text-white border-slate-700"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};

export function App() {
  return (
    <InventoryProvider>
      <AppShell />
    </InventoryProvider>
  );
}

export default App;
