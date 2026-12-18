import React, { useState } from "react";
import { BookOpen, ClipboardList, PackageMinus, SlidersHorizontal } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { StockAdjustment, StockIssue } from "../types/inventory";
import { formatNumber } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

const REASONS: StockAdjustment["reason"][] = [
  "Damaged",
  "Shrinkage",
  "Vendor Return",
  "Found Stock",
  "Quality Hold"
];

const DEPARTMENTS: StockIssue["department"][] = [
  "Fulfillment Ops",
  "Field Maintenance",
  "QA Engineering",
  "Packaging Line"
];

type OpsTab = "adjustment" | "issue" | "ledger" | "reconciliation";

export const AdjustmentsPage: React.FC = () => {
  const {
    adjustments,
    issues,
    ledger,
    cycleCounts,
    warehouses,
    products,
    user,
    settings,
    createAdjustment,
    createStockIssue,
    notify
  } = useInventory();

  const [activeTab, setActiveTab] = useState<OpsTab>("adjustment");

  // Adjustment state
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id ?? "wh-sea");
  const [productId, setProductId] = useState(products[0]?.id ?? "prod-1");
  const [direction, setDirection] = useState<"add" | "remove">("remove");
  const [qty, setQty] = useState("5");
  const [reason, setReason] = useState<StockAdjustment["reason"]>("Damaged");
  const [notes, setNotes] = useState("");
  const [adjError, setAdjError] = useState("");

  // Stock Issue state
  const [issueWh, setIssueWh] = useState(warehouses[0]?.id ?? "wh-sea");
  const [issueProd, setIssueProd] = useState(products[2]?.id ?? products[0]?.id ?? "prod-1");
  const [issueQty, setIssueQty] = useState("10");
  const [department, setDepartment] = useState<StockIssue["department"]>("Packaging Line");
  const [workOrder, setWorkOrder] = useState("WO-9925");
  const [issueNotes, setIssueNotes] = useState("");

  const [ledgerFilter, setLedgerFilter] = useState("all");

  const currentProd = products.find((p) => p.id === productId);
  const currentQty = currentProd?.stockByWarehouse[warehouseId] ?? 0;
  const numericQty = Math.max(1, Number(qty) || 0);
  const delta = direction === "add" ? numericQty : -numericQty;
  const projectedQty = Math.max(0, currentQty + delta);

  const issueTargetProd = products.find((p) => p.id === issueProd);
  const issueAvailable = issueTargetProd?.stockByWarehouse[issueWh] ?? 0;

  const handleApplyAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericQty <= 0) {
      setAdjError("Quantity must be greater than zero.");
      return;
    }
    if (settings.requireAdjustmentNotes && !notes.trim()) {
      setAdjError("Audit notes are required by workspace policy.");
      return;
    }
    setAdjError("");
    createAdjustment({
      warehouseId,
      productId,
      quantityDelta: delta,
      reason,
      adjustedBy: user.name,
      notes: notes.trim() || "Manual inventory adjustment"
    });
    setNotes("");
  };

  const handleIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = Math.max(1, Number(issueQty) || 0);
    if (q <= 0) {
      notify("Issue quantity must be greater than 0.", "error");
      return;
    }
    const ok = createStockIssue({
      warehouseId: issueWh,
      productId: issueProd,
      quantity: q,
      department,
      workOrder: workOrder.trim() || "WO-INTERNAL",
      issuedBy: user.name,
      notes: issueNotes.trim() || `Issued to ${department}`
    });
    if (ok) {
      setIssueNotes("");
    }
  };

  const filteredLedger = ledger.filter(
    (entry) => ledgerFilter === "all" || entry.type === ledgerFilter
  );

  const reconciledSessions = cycleCounts.filter((c) => c.reconciled);

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Inventory Operations"
        title="Stock Adjustments, Issues & Ledger"
        description="Execute stock adjustments, issue internal materials, inspect reconciliation history, and audit the transaction ledger."
      />

      {/* Operation Sub-Tabs */}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {[
          { id: "adjustment", label: "Stock Adjustment", icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
          { id: "issue", label: "Stock Issue", icon: <PackageMinus className="w-3.5 h-3.5" /> },
          { id: "ledger", label: `Transaction Ledger (${ledger.length})`, icon: <BookOpen className="w-3.5 h-3.5" /> },
          { id: "reconciliation", label: "Reconciliation History", icon: <ClipboardList className="w-3.5 h-3.5" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as OpsTab)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-[#0F172A] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: STOCK ADJUSTMENT */}
      {activeTab === "adjustment" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <Card className="xl:col-span-1 h-fit">
            <CardHeader
              title="New Stock Adjustment"
              subtitle="Updates warehouse bin counts immediately"
              action={<SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />}
            />
            <form onSubmit={handleApplyAdjustment} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Warehouse
                </label>
                <select
                  value={warehouseId}
                  onChange={(e) => setWarehouseId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.code} — {w.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product SKU
                </label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Action
                  </label>
                  <select
                    value={direction}
                    onChange={(e) => setDirection(e.target.value as "add" | "remove")}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    <option value="remove">Deduct (-)</option>
                    <option value="add">Increase (+)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason Code
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as StockAdjustment["reason"])}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Audit Notes {settings.requireAdjustmentNotes && <span className="text-[#DC2626]">*</span>}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Explain discrepancy or inspection reference..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500">Current:</span>{" "}
                  <strong className="text-slate-900">{formatNumber(currentQty)}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Projected:</span>{" "}
                  <strong className="text-[#2563EB]">{formatNumber(projectedQty)}</strong>
                </div>
              </div>

              {adjError && (
                <div role="alert" className="p-2.5 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 text-xs font-medium text-[#DC2626]">
                  {adjError}
                </div>
              )}

              <Button type="submit" className="w-full">
                Apply Stock Adjustment
              </Button>
            </form>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader
              title="Adjustment Audit History"
              subtitle="Manual variance adjustments applied across hubs"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Ref #</th>
                    <th className="py-3 px-4">Product &amp; Hub</th>
                    <th className="py-3 px-4">Reason</th>
                    <th className="py-3 px-4 text-right">Delta</th>
                    <th className="py-3 px-4">Auditor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {adjustments.map((adj) => {
                    const prod = products.find((p) => p.id === adj.productId);
                    const wh = warehouses.find((w) => w.id === adj.warehouseId);
                    const positive = adj.quantityDelta >= 0;
                    return (
                      <tr key={adj.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900">
                          {adj.adjustmentNumber}
                          <div className="text-slate-400 font-sans font-normal mt-0.5">
                            {adj.createdAt}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">
                            {prod?.name ?? adj.productId}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            <span className="font-mono">{wh?.code}</span> · {adj.notes}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge tone={positive ? "info" : "warning"}>{adj.reason}</Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold">
                          <span className={positive ? "text-[#16A34A]" : "text-[#DC2626]"}>
                            {positive ? `+${adj.quantityDelta}` : adj.quantityDelta}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {adj.adjustedBy}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: STOCK ISSUE INTERFACE */}
      {activeTab === "issue" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <Card className="xl:col-span-1 h-fit">
            <CardHeader
              title="Issue Stock Out"
              subtitle="Dispatch consumables or hardware to internal work orders"
              action={<PackageMinus className="w-4 h-4 text-[#2563EB]" />}
            />
            <form onSubmit={handleIssueSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Source Warehouse
                </label>
                <select
                  value={issueWh}
                  onChange={(e) => setIssueWh(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.code} — {w.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product (Available: {formatNumber(issueAvailable)})
                </label>
                <select
                  value={issueProd}
                  onChange={(e) => setIssueProd(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name} ({p.stockByWarehouse[issueWh] ?? 0} avail)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as StockIssue["department"])}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={issueQty}
                    onChange={(e) => setIssueQty(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Order / Ticket #
                </label>
                <input
                  type="text"
                  value={workOrder}
                  onChange={(e) => setWorkOrder(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dispatch Notes
                </label>
                <input
                  type="text"
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder="Recipient station or purpose..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <Button type="submit" className="w-full">
                Confirm Stock Issue
              </Button>
            </form>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader
              title="Issued Stock History"
              subtitle="Internal material and equipment dispatches"
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Issue #</th>
                    <th className="py-3 px-4">Product &amp; Warehouse</th>
                    <th className="py-3 px-4">Department &amp; WO</th>
                    <th className="py-3 px-4 text-right">Qty Issued</th>
                    <th className="py-3 px-4">Issued By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {issues.map((iss) => {
                    const prod = products.find((p) => p.id === iss.productId);
                    const wh = warehouses.find((w) => w.id === iss.warehouseId);
                    return (
                      <tr key={iss.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900">
                          {iss.issueNumber}
                          <div className="text-slate-400 font-sans font-normal mt-0.5">
                            {iss.createdAt}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">
                            {prod?.name ?? iss.productId}
                          </div>
                          <div className="text-xs text-slate-500 font-mono">
                            {wh?.code} · {iss.notes}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <Badge tone="info">{iss.department}</Badge>
                          <div className="font-mono text-slate-400 mt-1">{iss.workOrder}</div>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-[#DC2626]">
                          -{iss.quantity}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">{iss.issuedBy}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: UNIFIED TRANSACTION LEDGER */}
      {activeTab === "ledger" && (
        <Card>
          <CardHeader
            title="Unified Transaction Ledger"
            subtitle="Immutable feed across Receipts, Transfers, Stock Issues, Adjustments, and Reconciliations"
            action={
              <select
                value={ledgerFilter}
                onChange={(e) => setLedgerFilter(e.target.value)}
                aria-label="Filter transaction type"
                className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700"
              >
                <option value="all">All Event Types</option>
                <option value="Receipt">Receipt</option>
                <option value="Transfer">Transfer</option>
                <option value="Stock Issue">Stock Issue</option>
                <option value="Adjustment">Adjustment</option>
                <option value="Cycle Reconciliation">Cycle Reconciliation</option>
              </select>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Date &amp; Ref</th>
                  <th className="py-3 px-4">Operation</th>
                  <th className="py-3 px-4">SKU &amp; Product</th>
                  <th className="py-3 px-4">Warehouse</th>
                  <th className="py-3 px-4 text-right">Qty Change</th>
                  <th className="py-3 px-4">Actor &amp; Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono text-xs">
                      <div className="font-semibold text-slate-900">{entry.refNumber}</div>
                      <div className="text-slate-400">{entry.date}</div>
                    </td>
                    <td className="py-3.5 px-4">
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
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">{entry.productName}</div>
                      <div className="text-xs font-mono text-slate-400">{entry.productSku}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                      {entry.warehouseLabel}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold">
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
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{entry.actor}</div>
                      <div className="text-slate-500">{entry.notes}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: RECONCILIATION HISTORY */}
      {activeTab === "reconciliation" && (
        <Card>
          <CardHeader
            title="Stock Reconciliation History"
            subtitle="Completed cycle counts that reconciled bin balances"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Count #</th>
                  <th className="py-3 px-4">Warehouse &amp; Zone</th>
                  <th className="py-3 px-4">Auditor</th>
                  <th className="py-3 px-4 text-right">SKUs Audited</th>
                  <th className="py-3 px-4 text-right">Net Variance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reconciledSessions.map((cc) => {
                  const wh = warehouses.find((w) => w.id === cc.warehouseId);
                  const netVar = cc.lines.reduce(
                    (sum, l) => sum + ((l.countedQty ?? l.systemQty) - l.systemQty),
                    0
                  );
                  return (
                    <tr key={cc.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900">
                        {cc.countNumber}
                        <div className="text-slate-400 font-sans font-normal">
                          {cc.scheduledDate}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{cc.zone}</div>
                        <div className="text-xs font-mono text-slate-500">{wh?.name}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">{cc.assignee}</td>
                      <td className="py-3.5 px-4 text-right font-semibold">{cc.lines.length}</td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold">
                        <span className={netVar === 0 ? "text-[#16A34A]" : "text-[#F59E0B]"}>
                          {netVar > 0 ? `+${netVar}` : netVar}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone="success" dot>
                          Reconciled
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
