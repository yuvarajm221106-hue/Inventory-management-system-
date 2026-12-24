import React, { useState } from "react";
import { CheckCircle2, Plus, ReceiptText } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { PurchaseReceipt } from "../types/inventory";
import { formatCurrencyExact, formatNumber } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";

export const ReceiptsPage: React.FC = () => {
  const { receipts, suppliers, warehouses, products, addReceipt, markReceiptReceived } =
    useInventory();
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const defaultProd = products[0];
  const [form, setForm] = useState({
    poNumber: "PO-88450",
    supplier: suppliers[0]?.name ?? "Kestrel Hardware Co.",
    warehouseId: warehouses[0]?.id ?? "wh-sea",
    productId: defaultProd?.id ?? "prod-1",
    orderedQty: "50",
    unitPrice: String(defaultProd?.unitCost ?? 118),
    status: "Pending Inspection" as PurchaseReceipt["status"],
    notes: ""
  });

  const filtered = receipts.filter(
    (r) => statusFilter === "all" || r.status === statusFilter
  );

  const lineTotal =
    Math.max(0, Number(form.orderedQty) || 0) * Math.max(0, Number(form.unitPrice) || 0);

  const handleProductChange = (nextProductId: string) => {
    const prod = products.find((p) => p.id === nextProductId);
    setForm((prev) => ({
      ...prev,
      productId: nextProductId,
      unitPrice: String(prod?.unitCost ?? prev.unitPrice)
    }));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Number(form.orderedQty) || 1);
    const unitCost = Math.max(0, Number(form.unitPrice) || 0);
    addReceipt({
      poNumber: form.poNumber.trim() || "PO-NEW",
      supplier: form.supplier,
      warehouseId: form.warehouseId,
      expectedDate: new Date().toISOString().slice(0, 10),
      receivedDate: new Date().toISOString().slice(0, 10),
      status: form.status,
      items: [
        {
          productId: form.productId,
          orderedQty: qty,
          receivedQty: form.status === "Received" ? qty : 0,
          unitCost
        }
      ],
      notes: form.notes.trim() || "Created from Purchase Management console."
    });
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Purchase Management"
        title="Purchases & Receipts"
        description="Create supplier purchase receipts with quantity & unit pricing, track inbound status, and post stock."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
            Create Purchase Receipt
          </Button>
        }
      />

      <div className="flex items-center gap-2 mb-5 flex-wrap">
        {(["all", "Pending Inspection", "Partial", "Received"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              statusFilter === st
                ? "bg-[#0F172A] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {st === "all" ? `All Purchases (${receipts.length})` : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ReceiptText className="w-6 h-6" />}
            title="No purchase receipts in this status"
            description="Switch filters or log a new supplier purchase receipt."
            actionLabel="Create Purchase Receipt"
            onAction={() => setModalOpen(true)}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((rcp) => {
            const wh = warehouses.find((w) => w.id === rcp.warehouseId);
            const totalCost = rcp.items.reduce(
              (sum, it) => sum + it.orderedQty * it.unitCost,
              0
            );

            return (
              <Card key={rcp.id} className="p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                      <ReceiptText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-[#0F172A]">
                          {rcp.receiptNumber}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs font-mono text-slate-600">{rcp.poNumber}</span>
                        <Badge tone={statusToTone(rcp.status)} dot>
                          {rcp.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Supplier: <strong className="text-slate-700">{rcp.supplier}</strong> ·
                        Destination:{" "}
                        <strong className="text-slate-700">{wh?.name ?? rcp.warehouseId}</strong> ·
                        Date: {rcp.receivedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-400 uppercase font-semibold">
                        Receipt Total
                      </div>
                      <div className="text-base font-bold text-[#0F172A]">
                        {formatCurrencyExact(totalCost)}
                      </div>
                    </div>
                    {rcp.status !== "Received" && (
                      <Button
                        size="sm"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        onClick={() => markReceiptReceived(rcp.id)}
                      >
                        Mark Received
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-400 uppercase tracking-wider border-b border-slate-100">
                        <th className="py-2 pr-4">Product</th>
                        <th className="py-2 px-4 text-right">Ordered</th>
                        <th className="py-2 px-4 text-right">Received</th>
                        <th className="py-2 px-4 text-right">Unit Price</th>
                        <th className="py-2 pl-4 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {rcp.items.map((line) => {
                        const prod = products.find((p) => p.id === line.productId);
                        return (
                          <tr key={line.productId}>
                            <td className="py-2 pr-4 font-medium text-slate-800">
                              {prod?.name ?? line.productId}{" "}
                              <span className="font-mono text-slate-400 ml-1">
                                ({prod?.sku})
                              </span>
                            </td>
                            <td className="py-2 px-4 text-right font-medium">
                              {formatNumber(line.orderedQty)}
                            </td>
                            <td className="py-2 px-4 text-right font-semibold text-slate-900">
                              {formatNumber(line.receivedQty)}
                            </td>
                            <td className="py-2 px-4 text-right text-slate-600">
                              {formatCurrencyExact(line.unitCost)}
                            </td>
                            <td className="py-2 pl-4 text-right font-bold text-[#0F172A]">
                              {formatCurrencyExact(line.orderedQty * line.unitCost)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {rcp.notes && (
                  <p className="mt-3 text-xs text-slate-500 bg-[#F8FAFC] rounded-lg px-3 py-2">
                    Note: {rcp.notes}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New Purchase Receipt"
        subtitle="Select supplier, product, quantity, and unit cost. Received orders update stock immediately."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                PO Number
              </label>
              <input
                type="text"
                required
                value={form.poNumber}
                onChange={(e) => setForm({ ...form, poNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Supplier
              </label>
              <select
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Destination Warehouse
              </label>
              <select
                value={form.warehouseId}
                onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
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
                Receipt Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as PurchaseReceipt["status"] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="Pending Inspection">Pending Inspection</option>
                <option value="Received">Received</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product SKU
              </label>
              <select
                value={form.productId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name}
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
                value={form.orderedQty}
                onChange={(e) => setForm({ ...form, orderedQty: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Receiving Notes
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Dock number, seal integrity, or inspection notes..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Calculated PO Line Total</span>
            <strong className="text-base font-bold text-[#0F172A]">
              {formatCurrencyExact(lineTotal)}
            </strong>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Purchase Receipt</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
