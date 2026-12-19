import React, { useState } from "react";
import { Download, Printer, TrendingUp } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { MONTHLY_MOVEMENT } from "../data/mockData";
import { formatCurrency, formatCurrencyExact, formatNumber, getTotalStock } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { KpiCard } from "../components/ui/KpiCard";
import {
  DonutChart,
  DonutSlice,
  MovementBarChart,
  ValuationLineChart
} from "../components/ui/Charts";

const WAREHOUSE_COLORS = ["#2563EB", "#0F172A", "#0EA5E9", "#16A34A", "#6366F1"];

type ReportDataset = "valuation" | "sales" | "low-stock" | "purchases" | "ledger";

export const ReportsPage: React.FC = () => {
  const { products, warehouses, receipts, ledger, salesOrders, notify } = useInventory();
  const [exportDataset, setExportDataset] = useState<ReportDataset>("valuation");

  const totalCostValuation = products.reduce(
    (s, p) => s + getTotalStock(p) * p.unitCost,
    0
  );
  const totalRetailPotential = products.reduce(
    (s, p) => s + getTotalStock(p) * p.sellingPrice,
    0
  );
  const grossMarginPct =
    totalRetailPotential > 0
      ? Math.round(((totalRetailPotential - totalCostValuation) / totalRetailPotential) * 100)
      : 0;

  const lowStockProducts = products.filter(
    (p) => p.status === "Low Stock" || p.status === "Out of Stock"
  );

  const totalPurchaseSpend = receipts.reduce(
    (sum, r) => sum + r.items.reduce((s, it) => s + it.orderedQty * it.unitCost, 0),
    0
  );

  const totalSalesRevenue = salesOrders.reduce(
    (sum, so) => sum + so.quantity * so.unitPrice,
    0
  );
  const totalUnitsSold = salesOrders.reduce((sum, so) => sum + so.quantity, 0);

  const warehouseSlices: DonutSlice[] = warehouses.map((wh, idx) => ({
    label: `${wh.code} (${wh.city})`,
    value: Math.round(
      products.reduce((s, p) => s + (p.stockByWarehouse[wh.id] ?? 0) * p.unitCost, 0)
    ),
    color: WAREHOUSE_COLORS[idx % WAREHOUSE_COLORS.length]
  }));

  const exportCsv = () => {
    let csvContent = "";
    let filename = "stockflow-report.csv";

    if (exportDataset === "valuation") {
      filename = "stockflow-valuation-report.csv";
      csvContent =
        "SKU,Name,Category,OnHandUnits,UnitCost,TotalCostValue,Status\n" +
        products
          .map((p) => {
            const qty = getTotalStock(p);
            return `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.category}",${qty},${p.unitCost},${(
              qty * p.unitCost
            ).toFixed(2)},"${p.status}"`;
          })
          .join("\n");
    } else if (exportDataset === "sales") {
      filename = "stockflow-sales-report.csv";
      csvContent =
        "OrderNumber,Customer,SKU,Product,Quantity,UnitPrice,TotalRevenue,Date,Status\n" +
        salesOrders
          .map((so) => {
            const prod = products.find((p) => p.id === so.productId);
            return `"${so.orderNumber}","${so.customerName.replace(/"/g, '""')}","${
              prod?.sku ?? so.productId
            }","${(prod?.name ?? "Product").replace(/"/g, '""')}",${so.quantity},${so.unitPrice},${(
              so.quantity * so.unitPrice
            ).toFixed(2)},"${so.date}","${so.status}"`;
          })
          .join("\n");
    } else if (exportDataset === "low-stock") {
      filename = "stockflow-low-stock-reorder.csv";
      csvContent =
        "SKU,Name,Supplier,OnHand,ReorderPoint,SuggestedOrderQty,EstimatedCost\n" +
        lowStockProducts
          .map((p) => {
            const onHand = getTotalStock(p);
            const suggested = Math.max(p.reorderPoint * 2 - onHand, p.reorderPoint);
            return `"${p.sku}","${p.name.replace(/"/g, '""')}","${p.supplier}",${onHand},${p.reorderPoint},${suggested},${(
              suggested * p.unitCost
            ).toFixed(2)}`;
          })
          .join("\n");
    } else if (exportDataset === "purchases") {
      filename = "stockflow-purchase-report.csv";
      csvContent =
        "ReceiptNumber,PONumber,Supplier,Status,Date,TotalValue\n" +
        receipts
          .map((r) => {
            const val = r.items.reduce((s, it) => s + it.orderedQty * it.unitCost, 0);
            return `"${r.receiptNumber}","${r.poNumber}","${r.supplier}","${r.status}","${r.receivedDate}",${val.toFixed(
              2
            )}`;
          })
          .join("\n");
    } else {
      filename = "stockflow-transaction-ledger.csv";
      csvContent =
        "RefNumber,Type,Warehouse,SKU,Product,QuantityChange,Actor,Date\n" +
        ledger
          .map(
            (l) =>
              `"${l.refNumber}","${l.type}","${l.warehouseLabel}","${l.productSku}","${l.productName.replace(
                /"/g,
                '""'
              )}",${l.quantityChange},"${l.actor}","${l.date}"`
          )
          .join("\n");
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filename}`);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Analytics & Reports"
        title="Reports & Executive Analytics"
        description="Analyze stock valuation, low-stock reorder needs, purchase spend, warehouse comparison, and export reports."
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={exportDataset}
              onChange={(e) => setExportDataset(e.target.value as ReportDataset)}
              aria-label="Select report dataset to export"
              className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="valuation">Stock Valuation Report</option>
              <option value="sales">Sales &amp; Revenue Report</option>
              <option value="low-stock">Low-Stock Reorder Report</option>
              <option value="purchases">Purchase Activity Report</option>
              <option value="ledger">Transaction Ledger</option>
            </select>
            <Button leftIcon={<Download className="w-4 h-4" />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Button
              variant="outline"
              leftIcon={<Printer className="w-4 h-4" />}
              onClick={() => window.print()}
            >
              Print
            </Button>
          </div>
        }
      />

      {/* Executive Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Cost Valuation"
          value={formatCurrency(totalCostValuation)}
          delta="+7.2%"
          deltaPositive
          subtitle="weighted inventory cost"
          icon={<TrendingUp className="w-5 h-5" />}
          accentClass="bg-[#2563EB]/10 text-[#2563EB]"
        />
        <KpiCard
          label="Retail Potential"
          value={formatCurrency(totalRetailPotential)}
          delta={`${grossMarginPct}% margin`}
          deltaPositive
          subtitle="projected gross margin"
          icon={<TrendingUp className="w-5 h-5" />}
          accentClass="bg-[#16A34A]/10 text-[#16A34A]"
        />
        <KpiCard
          label="Purchase Spend"
          value={formatCurrency(totalPurchaseSpend)}
          delta={`${receipts.length} POs`}
          deltaPositive
          subtitle="active purchase receipts"
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <KpiCard
          label="Sales Revenue"
          value={formatCurrency(totalSalesRevenue)}
          delta={`${formatNumber(totalUnitsSold)} units sold`}
          deltaPositive
          subtitle={`${salesOrders.length} fulfilled orders`}
          icon={<TrendingUp className="w-5 h-5" />}
          accentClass="bg-[#16A34A]/10 text-[#16A34A]"
        />
      </div>

      {/* Valuation & Movement Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <Card>
          <CardHeader
            title="Stock Valuation Trend"
            subtitle="6-month inventory capital trajectory ($ thousands)"
          />
          <div className="p-5">
            <ValuationLineChart data={MONTHLY_MOVEMENT} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Inventory Movement Chart"
            subtitle="Monthly inbound vs. outbound units"
          />
          <div className="p-5">
            <MovementBarChart data={MONTHLY_MOVEMENT} />
          </div>
        </Card>
      </div>

      {/* Warehouse Comparison & Low Stock Report */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 mb-6">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Warehouse Distribution"
            subtitle="Capital allocation by hub"
          />
          <div className="p-5">
            <DonutChart
              slices={warehouseSlices}
              centerLabel="Network"
              centerValue={formatCurrency(totalCostValuation)}
            />
          </div>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader
            title="Warehouse Comparison"
            subtitle="Side-by-side capacity, unit count, and valuation"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Warehouse</th>
                  <th className="py-3 px-4 text-right">Units</th>
                  <th className="py-3 px-4 text-right">Capacity</th>
                  <th className="py-3 px-4 text-right">Utilization</th>
                  <th className="py-3 px-4 text-right">Valuation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {warehouses.map((wh) => {
                  const units = products.reduce(
                    (s, p) => s + (p.stockByWarehouse[wh.id] ?? 0),
                    0
                  );
                  const val = products.reduce(
                    (s, p) => s + (p.stockByWarehouse[wh.id] ?? 0) * p.unitCost,
                    0
                  );
                  const pct = Math.min(100, Math.round((units / wh.capacityUnits) * 100));
                  return (
                    <tr key={wh.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0F172A]">{wh.name}</div>
                        <div className="text-xs font-mono text-slate-400">
                          {wh.code} · {wh.city}, {wh.state}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-medium">{formatNumber(units)}</td>
                      <td className="py-3 px-4 text-right text-slate-500">
                        {formatNumber(wh.capacityUnits)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Badge tone={pct >= 80 ? "warning" : "success"}>{pct}%</Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#0F172A]">
                        {formatCurrency(val)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Low Stock Report & Purchase Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Low-Stock & Reorder Report"
            subtitle="SKUs requiring replenishment orders"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">SKU / Product</th>
                  <th className="py-3 px-4 text-right">On Hand</th>
                  <th className="py-3 px-4 text-right">Reorder At</th>
                  <th className="py-3 px-4 text-right">Est. Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lowStockProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-500">
                      No low-stock SKUs detected.
                    </td>
                  </tr>
                ) : (
                  lowStockProducts.map((p) => {
                    const qty = getTotalStock(p);
                    const suggested = Math.max(p.reorderPoint * 2 - qty, p.reorderPoint);
                    return (
                      <tr key={p.id}>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#0F172A]">{p.name}</div>
                          <div className="text-xs font-mono text-slate-400">
                            {p.sku} · {p.supplier}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Badge tone={statusToTone(p.status)}>{qty}</Badge>
                        </td>
                        <td className="py-3 px-4 text-right text-slate-600">{p.reorderPoint}</td>
                        <td className="py-3 px-4 text-right font-semibold text-[#0F172A]">
                          {suggested} units ({formatCurrency(suggested * p.unitCost)})
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Purchase Spend Report"
            subtitle="Recent supplier PO totals and receiving status"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Receipt / PO</th>
                  <th className="py-3 px-4">Supplier</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.map((r) => {
                  const val = r.items.reduce((s, it) => s + it.orderedQty * it.unitCost, 0);
                  return (
                    <tr key={r.id}>
                      <td className="py-3 px-4 font-mono text-xs">
                        <div className="font-semibold text-slate-900">{r.receiptNumber}</div>
                        <div className="text-slate-400">{r.poNumber}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{r.supplier}</td>
                      <td className="py-3 px-4">
                        <Badge tone={statusToTone(r.status)} dot>
                          {r.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#0F172A]">
                        {formatCurrencyExact(val)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Sales & Outbound Revenue Report */}
      <Card className="mt-6">
        <CardHeader
          title="Sales & Outbound Revenue Report"
          subtitle="Fulfilled customer sales orders and outbound revenue by SKU"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product / SKU</th>
                <th className="py-3 px-4 text-right">Qty Sold</th>
                <th className="py-3 px-4 text-right">Unit Price</th>
                <th className="py-3 px-4 text-right">Revenue</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesOrders.map((so) => {
                const prod = products.find((p) => p.id === so.productId);
                return (
                  <tr key={so.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0F172A]">
                      {so.orderNumber}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-800">
                      {so.customerName}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <div className="font-medium text-slate-800">{prod?.name ?? "Product"}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {prod?.sku ?? so.productId}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums text-slate-800">
                      {formatNumber(so.quantity)}
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-slate-600 tabular-nums">
                      {formatCurrencyExact(so.unitPrice)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-[#16A34A] tabular-nums">
                      {formatCurrencyExact(so.quantity * so.unitPrice)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">{so.date}</td>
                    <td className="py-3 px-4">
                      <Badge tone="success" dot>
                        {so.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
