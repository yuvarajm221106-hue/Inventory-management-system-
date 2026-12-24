import React from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  ClipboardCheck,
  DollarSign,
  Package,
  Plus,
  ReceiptText,
  SlidersHorizontal,
  TrendingUp,
  Warehouse as WarehouseIcon
} from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { MONTHLY_MOVEMENT } from "../data/mockData";
import { formatCurrency, formatCurrencyExact, formatNumber, getTotalStock } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { DonutChart, DonutSlice, MovementBarChart } from "../components/ui/Charts";

const CATEGORY_COLORS: Record<string, string> = {
  Electronics: "#2563EB",
  Industrial: "#0F172A",
  Packaging: "#0EA5E9",
  Peripherals: "#6366F1",
  "Safety Gear": "#16A34A"
};

export const DashboardPage: React.FC = () => {
  const {
    products,
    warehouses,
    receipts,
    ledger,
    activeWarehouseFilter,
    setActiveScreen
  } = useInventory();

  const stockForScope = (p: (typeof products)[number]) =>
    activeWarehouseFilter === "all"
      ? getTotalStock(p)
      : p.stockByWarehouse[activeWarehouseFilter] ?? 0;

  const totalUnits = products.reduce((sum, p) => sum + stockForScope(p), 0);
  const totalValue = products.reduce((sum, p) => sum + stockForScope(p) * p.unitCost, 0);
  const lowStockItems = products.filter(
    (p) => p.status === "Low Stock" || p.status === "Out of Stock"
  );

  const categoryTotals: Record<string, number> = {};
  products.forEach((p) => {
    const val = stockForScope(p) * p.unitCost;
    categoryTotals[p.category] = (categoryTotals[p.category] ?? 0) + val;
  });

  const donutSlices: DonutSlice[] = Object.entries(categoryTotals).map(([label, val]) => ({
    label,
    value: Math.round(val),
    color: CATEGORY_COLORS[label] || "#64748b"
  }));

  const selectedWarehouseName =
    activeWarehouseFilter === "all"
      ? "All Warehouse Locations"
      : warehouses.find((w) => w.id === activeWarehouseFilter)?.name ?? "Selected Hub";

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Operations Command"
        title="Executive Dashboard"
        description={`Live inventory health, valuation, and stock movements across ${selectedWarehouseName}.`}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeftRight className="w-3.5 h-3.5" />}
              onClick={() => setActiveScreen("transfers")}
            >
              Transfer Stock
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => setActiveScreen("adjustments")}
            >
              Adjust / Issue
            </Button>
            <Button
              size="sm"
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setActiveScreen("receipts")}
            >
              New Purchase
            </Button>
          </>
        }
      />

      {/* Quick Action Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <button
          type="button"
          onClick={() => setActiveScreen("products")}
          className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-[#2563EB] hover:shadow-card transition-all text-left"
        >
          <span className="w-9 h-9 rounded-lg bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
            <Package className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A] truncate">Manage Products</div>
            <div className="text-[11px] text-slate-500 truncate">Add or edit SKUs</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen("receipts")}
          className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-[#2563EB] hover:shadow-card transition-all text-left"
        >
          <span className="w-9 h-9 rounded-lg bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center shrink-0">
            <ReceiptText className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A] truncate">Receive PO</div>
            <div className="text-[11px] text-slate-500 truncate">Log supplier receipt</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen("cycle-counts")}
          className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-[#2563EB] hover:shadow-card transition-all text-left"
        >
          <span className="w-9 h-9 rounded-lg bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A] truncate">Cycle Count</div>
            <div className="text-[11px] text-slate-500 truncate">Audit zone bins</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen("reports")}
          className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-[#2563EB] hover:shadow-card transition-all text-left"
        >
          <span className="w-9 h-9 rounded-lg bg-[#F59E0B]/10 text-[#B45309] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#0F172A] truncate">Export Reports</div>
            <div className="text-[11px] text-slate-500 truncate">Valuation &amp; CSV</div>
          </div>
        </button>
      </div>

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Total Products"
          value={String(products.length)}
          delta={`${formatNumber(totalUnits)} units`}
          deltaPositive
          subtitle="active catalog SKUs"
          icon={<Package className="w-5 h-5" />}
          accentClass="bg-[#2563EB]/10 text-[#2563EB]"
        />
        <KpiCard
          label="Total Stock Value"
          value={formatCurrency(totalValue)}
          delta="+7.2%"
          deltaPositive
          subtitle="cost valuation on hand"
          icon={<DollarSign className="w-5 h-5" />}
          accentClass="bg-[#16A34A]/10 text-[#16A34A]"
        />
        <KpiCard
          label="Low Stock Alerts"
          value={String(lowStockItems.length)}
          delta={lowStockItems.length > 0 ? "Needs Reorder" : "Optimal"}
          deltaPositive={lowStockItems.length === 0}
          subtitle="below safety threshold"
          icon={<AlertTriangle className="w-5 h-5" />}
          accentClass="bg-[#F59E0B]/10 text-[#B45309]"
        />
        <KpiCard
          label="Warehouse Locations"
          value={String(warehouses.length)}
          delta={`${warehouses.filter((w) => w.status === "Active").length} Active`}
          deltaPositive
          subtitle="fulfillment facilities"
          icon={<WarehouseIcon className="w-5 h-5" />}
          accentClass="bg-slate-100 text-[#0F172A]"
        />
      </div>

      {/* Inventory Overview Chart & Stock Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-6">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Inventory Overview Chart"
            subtitle="6-month inbound vs. outbound unit movement"
            action={
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<TrendingUp className="w-3.5 h-3.5" />}
                onClick={() => setActiveScreen("reports")}
              >
                Analytics
              </Button>
            }
          />
          <div className="p-5">
            <MovementBarChart data={MONTHLY_MOVEMENT} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Stock Distribution"
            subtitle="Valuation share by product category"
          />
          <div className="p-5">
            <DonutChart
              slices={donutSlices}
              centerLabel="Stock Value"
              centerValue={formatCurrency(totalValue)}
            />
          </div>
        </Card>
      </div>

      {/* Recent Stock Movements & Purchase Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Recent Stock Movements"
            subtitle="Latest transactions across receipts, transfers, issues, and adjustments"
            action={
              <button
                type="button"
                onClick={() => setActiveScreen("adjustments")}
                className="text-xs font-semibold text-[#2563EB] hover:text-blue-700"
              >
                View Ledger
              </button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-4">Ref</th>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Product</th>
                  <th className="py-2.5 px-4">Hub</th>
                  <th className="py-2.5 px-4 text-right">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.slice(0, 6).map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                      {entry.refNumber}
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        tone={
                          entry.type === "Receipt"
                            ? "success"
                            : entry.type === "Transfer"
                            ? "info"
                            : "warning"
                        }
                      >
                        {entry.type}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 truncate max-w-[200px]">
                        {entry.productName}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {entry.productSku}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {entry.warehouseLabel}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold">
                      <span
                        className={
                          entry.quantityChange >= 0 ? "text-[#16A34A]" : "text-[#DC2626]"
                        }
                      >
                        {entry.quantityChange >= 0
                          ? `+${entry.quantityChange}`
                          : entry.quantityChange}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Purchase Activity"
            subtitle="Recent supplier PO receipts"
            action={
              <button
                type="button"
                onClick={() => setActiveScreen("receipts")}
                className="text-xs font-semibold text-[#2563EB] hover:text-blue-700"
              >
                All POs
              </button>
            }
          />
          <div className="divide-y divide-slate-100">
            {receipts.slice(0, 4).map((rcp) => {
              const total = rcp.items.reduce(
                (s, it) => s + it.orderedQty * it.unitCost,
                0
              );
              return (
                <div key={rcp.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {rcp.receiptNumber}
                    </span>
                    <Badge tone={statusToTone(rcp.status)} dot>
                      {rcp.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                    <span className="truncate">{rcp.supplier}</span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrencyExact(total)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};
