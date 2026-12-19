import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  PackageX,
  Plus,
  ShoppingCart
} from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { Product } from "../types/inventory";
import { formatCurrency, formatCurrencyExact, formatNumber, getTotalStock } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { KpiCard } from "../components/ui/KpiCard";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";

export const AlertsPage: React.FC = () => {
  const { products, warehouses, addReceipt, setActiveScreen } = useInventory();

  const [severityFilter, setSeverityFilter] = useState<"all" | "Out of Stock" | "Low Stock">("all");
  const [reorderTarget, setReorderTarget] = useState<Product | null>(null);
  const [poWarehouseId, setPoWarehouseId] = useState(warehouses[0]?.id ?? "wh-sea");
  const [poQty, setPoQty] = useState("100");
  const [poReceiveNow, setPoReceiveNow] = useState(false);

  const outOfStockItems = useMemo(
    () => products.filter((p) => p.status === "Out of Stock"),
    [products]
  );
  const lowStockItems = useMemo(
    () => products.filter((p) => p.status === "Low Stock"),
    [products]
  );
  const allAlerts = useMemo(
    () =>
      products
        .filter((p) => p.status === "Low Stock" || p.status === "Out of Stock")
        .sort((a, b) => getTotalStock(a) - getTotalStock(b)),
    [products]
  );

  const healthyCount = products.filter((p) => p.status === "Active").length;

  const estimatedReorderCost = allAlerts.reduce((sum, p) => {
    const onHand = getTotalStock(p);
    const suggested = Math.max(p.reorderPoint * 2 - onHand, p.reorderPoint);
    return sum + suggested * p.unitCost;
  }, 0);

  const filtered = allAlerts.filter(
    (p) => severityFilter === "all" || p.status === severityFilter
  );

  const openReorderModal = (product: Product) => {
    const onHand = getTotalStock(product);
    const suggested = Math.max(product.reorderPoint * 2 - onHand, product.reorderPoint);
    setReorderTarget(product);
    setPoQty(String(suggested));
    setPoWarehouseId(warehouses[0]?.id ?? "wh-sea");
    setPoReceiveNow(false);
  };

  const handleConfirmReorder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderTarget) return;
    const qty = Math.max(1, Number(poQty) || 1);
    const today = new Date().toISOString().slice(0, 10);
    addReceipt({
      poNumber: `PO-${Math.floor(88500 + Math.random() * 900)}`,
      supplier: reorderTarget.supplier,
      warehouseId: poWarehouseId,
      expectedDate: today,
      receivedDate: today,
      status: poReceiveNow ? "Received" : "Pending Inspection",
      items: [
        {
          productId: reorderTarget.id,
          orderedQty: qty,
          receivedQty: poReceiveNow ? qty : 0,
          unitCost: reorderTarget.unitCost
        }
      ],
      notes: `Auto-generated from Low-Stock Alert for ${reorderTarget.sku}`
    });
    setReorderTarget(null);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Replenishment & Risk"
        title="Low-Stock Alerts"
        description="Monitor SKUs below safety thresholds and trigger one-click purchase orders to prevent stockouts."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveScreen("receipts")}
          >
            View All Purchases
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Out of Stock"
          value={String(outOfStockItems.length)}
          delta={outOfStockItems.length > 0 ? "Critical" : "Clear"}
          deltaPositive={outOfStockItems.length === 0}
          subtitle="zero units across hubs"
          icon={<PackageX className="w-5 h-5" />}
          accentClass="bg-[#DC2626]/10 text-[#DC2626]"
        />
        <KpiCard
          label="Low Stock Warnings"
          value={String(lowStockItems.length)}
          delta={lowStockItems.length > 0 ? "Reorder Soon" : "Optimal"}
          deltaPositive={lowStockItems.length === 0}
          subtitle="at or below reorder point"
          icon={<AlertTriangle className="w-5 h-5" />}
          accentClass="bg-[#F59E0B]/10 text-[#B45309]"
        />
        <KpiCard
          label="Est. Reorder Spend"
          value={formatCurrency(estimatedReorderCost)}
          subtitle="to restore 2× safety stock"
          icon={<DollarSign className="w-5 h-5" />}
          accentClass="bg-[#2563EB]/10 text-[#2563EB]"
        />
        <KpiCard
          label="Healthy SKUs"
          value={String(healthyCount)}
          delta={`${products.length} total`}
          deltaPositive
          subtitle="above safety threshold"
          icon={<CheckCircle2 className="w-5 h-5" />}
          accentClass="bg-[#16A34A]/10 text-[#16A34A]"
        />
      </div>

      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {(
          [
            { id: "all", label: `All Alerts (${allAlerts.length})` },
            { id: "Out of Stock", label: `Out of Stock (${outOfStockItems.length})` },
            { id: "Low Stock", label: `Low Stock (${lowStockItems.length})` }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSeverityFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              severityFilter === tab.id
                ? "bg-[#0F172A] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6 text-[#16A34A]" />}
            title="No stock alerts in this view"
            description="All products in this filter are currently stocked above their reorder thresholds."
            actionLabel="Browse Products"
            onAction={() => setActiveScreen("products")}
          />
        </Card>
      ) : (
        <Card>
          <CardHeader
            title="Actionable Reorder Queue"
            subtitle="Click Reorder PO to create a supplier purchase receipt for any flagged SKU"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Product / SKU</th>
                  <th className="py-3 px-4">Supplier</th>
                  <th className="py-3 px-4 text-right">On Hand</th>
                  <th className="py-3 px-4 text-right">Reorder Point</th>
                  <th className="py-3 px-4">Stock Level</th>
                  <th className="py-3 px-4 text-right">Suggested PO</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((p) => {
                  const onHand = getTotalStock(p);
                  const suggested = Math.max(p.reorderPoint * 2 - onHand, p.reorderPoint);
                  const ratio =
                    p.reorderPoint > 0 ? Math.min(100, Math.round((onHand / p.reorderPoint) * 100)) : 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#0F172A]">{p.name}</div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">
                          {p.sku} · {p.category}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                        {p.supplier}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold tabular-nums text-[#0F172A]">
                        {formatNumber(onHand)}
                      </td>
                      <td className="py-3.5 px-4 text-right text-xs text-slate-500 tabular-nums">
                        {formatNumber(p.reorderPoint)}
                      </td>
                      <td className="py-3.5 px-4 w-36">
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              p.status === "Out of Stock" ? "bg-[#DC2626]" : "bg-[#F59E0B]"
                            }`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1">{ratio}% of threshold</div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="text-xs font-semibold text-[#0F172A] tabular-nums">
                          +{formatNumber(suggested)} units
                        </div>
                        <div className="text-[11px] text-slate-500 tabular-nums">
                          {formatCurrencyExact(suggested * p.unitCost)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone={statusToTone(p.status)} dot>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          size="sm"
                          leftIcon={<ShoppingCart className="w-3.5 h-3.5" />}
                          onClick={() => openReorderModal(p)}
                        >
                          Reorder PO
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={Boolean(reorderTarget)}
        onClose={() => setReorderTarget(null)}
        title="Quick Reorder Purchase Order"
        subtitle={
          reorderTarget
            ? `${reorderTarget.name} (${reorderTarget.sku}) · ${reorderTarget.supplier}`
            : undefined
        }
      >
        {reorderTarget && (
          <form onSubmit={handleConfirmReorder} className="space-y-4">
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Current On-Hand:</span>{" "}
                <strong className="text-[#0F172A]">{formatNumber(getTotalStock(reorderTarget))}</strong>
              </div>
              <div>
                <span className="text-slate-500">Reorder Point:</span>{" "}
                <strong className="text-[#0F172A]">{formatNumber(reorderTarget.reorderPoint)}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Destination Warehouse
                </label>
                <select
                  value={poWarehouseId}
                  onChange={(e) => setPoWarehouseId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.code} — {w.city}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Order Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={poQty}
                  onChange={(e) => setPoQty(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={poReceiveNow}
                onChange={(e) => setPoReceiveNow(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              Mark as Received immediately (post stock to warehouse now)
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="text-xs text-slate-500">
                Est. Total:{" "}
                <strong className="text-[#0F172A]">
                  {formatCurrencyExact((Number(poQty) || 0) * reorderTarget.unitCost)}
                </strong>
              </div>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => setReorderTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" leftIcon={<Plus className="w-4 h-4" />}>
                  Create Purchase Order
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
