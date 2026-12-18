import React, { useState } from "react";
import { ArrowLeftRight, Building2, MapPin, Plus, UserCheck } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { Warehouse } from "../types/inventory";
import { formatCurrency, formatNumber } from "../utils/format";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

export const WarehousesPage: React.FC = () => {
  const { warehouses, products, addWarehouse, updateWarehouse, setActiveScreen } =
    useInventory();

  const [selectedWhId, setSelectedWhId] = useState<string>(warehouses[0]?.id ?? "");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: "",
    name: "",
    address: "",
    city: "",
    state: "",
    manager: "",
    capacityUnits: "8000",
    zones: "5",
    status: "Active" as Warehouse["status"]
  });

  const selectedWarehouse =
    warehouses.find((w) => w.id === selectedWhId) ?? warehouses[0];

  const openNew = () => {
    setForm({
      code: `HUB-0${warehouses.length + 1}`,
      name: "",
      address: "",
      city: "",
      state: "",
      manager: "",
      capacityUnits: "8000",
      zones: "5",
      status: "Active"
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    addWarehouse({
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      address: form.address.trim() || "100 Logistics Center Pkwy",
      city: form.city.trim(),
      state: form.state.trim().toUpperCase(),
      manager: form.manager.trim() || "Operations Lead",
      capacityUnits: Math.max(100, Number(form.capacityUnits) || 5000),
      zones: Math.max(1, Number(form.zones) || 4),
      status: form.status
    });
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Facilities"
        title="Warehouse Management"
        description="Inspect regional distribution hubs, available bin capacity, and per-warehouse stock overviews."
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<ArrowLeftRight className="w-4 h-4" />}
              onClick={() => setActiveScreen("transfers")}
            >
              Transfer Stock
            </Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openNew}>
              Add Warehouse
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {warehouses.map((wh) => {
          const units = products.reduce(
            (sum, p) => sum + (p.stockByWarehouse[wh.id] ?? 0),
            0
          );
          const valuation = products.reduce(
            (sum, p) => sum + (p.stockByWarehouse[wh.id] ?? 0) * p.unitCost,
            0
          );
          const skuCount = products.filter((p) => (p.stockByWarehouse[wh.id] ?? 0) > 0).length;
          const pct = Math.min(100, Math.round((units / wh.capacityUnits) * 100));
          const isSelected = selectedWarehouse?.id === wh.id;

          return (
            <Card
              key={wh.id}
              className={`p-5 flex flex-col gap-4 cursor-pointer transition-all ${
                isSelected ? "ring-2 ring-[#2563EB] border-[#2563EB]" : "hover:border-slate-300"
              }`}
            >
              <div
                onClick={() => setSelectedWhId(wh.id)}
                className="flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-[#0F172A]">{wh.name}</h3>
                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {wh.code}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {wh.address} · {wh.city}, {wh.state}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {wh.zones} Zones
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5" />
                          {wh.manager}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge tone={statusToTone(wh.status)} dot>
                    {wh.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-3 bg-[#F8FAFC] border border-slate-200/70 rounded-xl p-3.5 text-center">
                  <div>
                    <div className="text-[11px] text-slate-500">Available Units</div>
                    <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                      {formatNumber(units)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Stock Value</div>
                    <div className="text-sm font-bold text-[#0F172A] mt-0.5">
                      {formatCurrency(valuation)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Active SKUs</div>
                    <div className="text-sm font-bold text-[#0F172A] mt-0.5">{skuCount}</div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600">Capacity Utilization</span>
                    <span className="font-semibold text-slate-900">
                      {pct}% ({formatNumber(units)} / {formatNumber(wh.capacityUnits)})
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        pct >= 80 ? "bg-[#F59E0B]" : "bg-[#2563EB]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500">Facility Status Control</span>
                <select
                  value={wh.status}
                  aria-label={`Change status for ${wh.name}`}
                  onChange={(e) =>
                    updateWarehouse(wh.id, { status: e.target.value as Warehouse["status"] })
                  }
                  className="px-2.5 py-1 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700"
                >
                  <option value="Active">Active</option>
                  <option value="Near Capacity">Near Capacity</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Selected Warehouse Stock Overview Table */}
      {selectedWarehouse && (
        <Card>
          <CardHeader
            title={`Warehouse Stock Overview — ${selectedWarehouse.name} (${selectedWarehouse.code})`}
            subtitle={`Location: ${selectedWarehouse.address}, ${selectedWarehouse.city}, ${selectedWarehouse.state}`}
            action={
              <Button
                size="sm"
                variant="outline"
                leftIcon={<ArrowLeftRight className="w-3.5 h-3.5" />}
                onClick={() => setActiveScreen("transfers")}
              >
                Transfer From Hub
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">SKU</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Bin</th>
                  <th className="py-3 px-4 text-right">Available Qty</th>
                  <th className="py-3 px-4 text-right">Stock Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const qty = p.stockByWarehouse[selectedWarehouse.id] ?? 0;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800">
                        {p.sku}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#0F172A]">{p.name}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500">
                        {p.binLocation}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#0F172A]">
                        {formatNumber(qty)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600">
                        {formatCurrency(qty * p.unitCost)}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Warehouse"
        subtitle="Add a fulfillment hub to your inventory network."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Facility Code
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Facility Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Denver Mountain Hub"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Street Address
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="500 Commerce Dr"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">State</label>
              <input
                type="text"
                required
                maxLength={3}
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="CO"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Site Manager
              </label>
              <input
                type="text"
                value={form.manager}
                onChange={(e) => setForm({ ...form, manager: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Unit Capacity
              </label>
              <input
                type="number"
                min="100"
                value={form.capacityUnits}
                onChange={(e) => setForm({ ...form, capacityUnits: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Warehouse</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
