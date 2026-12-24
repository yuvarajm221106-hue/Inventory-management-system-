import React, { useState } from "react";
import { ArrowRight, Plus, Truck } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { formatNumber } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

export const TransfersPage: React.FC = () => {
  const {
    transfers,
    warehouses,
    products,
    user,
    createTransfer,
    advanceTransferStatus,
    notify
  } = useInventory();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    fromWarehouseId: warehouses[0]?.id ?? "wh-sea",
    toWarehouseId: warehouses[1]?.id ?? "wh-aus",
    productId: products[0]?.id ?? "prod-1",
    quantity: "20",
    carrier: "BlueLine Freight",
    etaDate: "2026-12-22"
  });

  const selectedProduct = products.find((p) => p.id === form.productId);
  const availableInSource = selectedProduct?.stockByWarehouse[form.fromWarehouseId] ?? 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.fromWarehouseId === form.toWarehouseId) {
      notify("Source and destination warehouses must be different.");
      return;
    }
    const qty = Math.max(1, Number(form.quantity) || 1);
    if (qty > availableInSource) {
      notify(`Only ${availableInSource} units available in source warehouse.`);
      return;
    }
    createTransfer({
      fromWarehouseId: form.fromWarehouseId,
      toWarehouseId: form.toWarehouseId,
      productId: form.productId,
      quantity: qty,
      carrier: form.carrier.trim() || "Internal Fleet",
      etaDate: form.etaDate,
      status: "Pending",
      requestedBy: user.name
    });
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Inter-Site Logistics"
        title="Stock Transfers"
        description="Rebalance inventory across regional warehouses with tracked transit statuses."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
            Create Transfer
          </Button>
        }
      />

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Transfer #</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4 text-right">Qty</th>
                <th className="py-3 px-4">Carrier &amp; ETA</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {transfers.map((trf) => {
                const fromWh = warehouses.find((w) => w.id === trf.fromWarehouseId);
                const toWh = warehouses.find((w) => w.id === trf.toWarehouseId);
                const prod = products.find((p) => p.id === trf.productId);

                return (
                  <tr key={trf.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">
                      {trf.transferNumber}
                      <div className="text-[11px] font-sans font-normal text-slate-400">
                        By {trf.requestedBy}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">{prod?.name ?? trf.productId}</div>
                      <div className="text-xs font-mono text-slate-500">{prod?.sku}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <span className="px-2 py-0.5 rounded bg-slate-100 font-mono">
                          {fromWh?.code}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-blue-600" />
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono">
                          {toWh?.code}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                      {formatNumber(trf.quantity)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      <div className="flex items-center gap-1 font-medium">
                        <Truck className="w-3.5 h-3.5 text-slate-400" />
                        {trf.carrier}
                      </div>
                      <div className="text-slate-400 mt-0.5">ETA {trf.etaDate}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge tone={statusToTone(trf.status)} dot>
                        {trf.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {trf.status === "Pending" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => advanceTransferStatus(trf.id, "In Transit")}
                        >
                          Dispatch
                        </Button>
                      )}
                      {trf.status === "In Transit" && (
                        <Button
                          size="sm"
                          onClick={() => advanceTransferStatus(trf.id, "Completed")}
                        >
                          Complete Transfer
                        </Button>
                      )}
                      {trf.status === "Completed" && (
                        <span className="text-xs text-slate-400 font-medium">Posted</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Inter-Warehouse Transfer"
        subtitle="Completing a transfer deducts stock from source and credits destination."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                From Warehouse
              </label>
              <select
                value={form.fromWarehouseId}
                onChange={(e) => setForm({ ...form, fromWarehouseId: e.target.value })}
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
                To Warehouse
              </label>
              <select
                value={form.toWarehouseId}
                onChange={(e) => setForm({ ...form, toWarehouseId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.code} — {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product (Available at Source: {availableInSource} units)
              </label>
              <select
                value={form.productId}
                onChange={(e) => setForm({ ...form, productId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.sku} — {p.name} ({p.stockByWarehouse[form.fromWarehouseId] ?? 0} avail)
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
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Carrier
              </label>
              <input
                type="text"
                value={form.carrier}
                onChange={(e) => setForm({ ...form, carrier: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Transfer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
