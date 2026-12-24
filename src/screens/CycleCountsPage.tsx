import React, { useState } from "react";
import { CheckCheck, ClipboardCheck, Plus } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

export const CycleCountsPage: React.FC = () => {
  const {
    cycleCounts,
    warehouses,
    products,
    createCycleCount,
    updateCycleCountLine,
    completeCycleCount
  } = useInventory();

  const [selectedId, setSelectedId] = useState<string>(cycleCounts[0]?.id ?? "");
  const [modalOpen, setModalOpen] = useState(false);
  const [newWh, setNewWh] = useState(warehouses[0]?.id ?? "wh-sea");
  const [newZone, setNewZone] = useState("Zone B (Industrial)");
  const [newAssignee, setNewAssignee] = useState("Hannah Brooks");

  const activeSession = cycleCounts.find((c) => c.id === selectedId) ?? cycleCounts[0];

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = products.slice(0, 3).map((p) => ({
      productId: p.id,
      systemQty: p.stockByWarehouse[newWh] ?? 0,
      countedQty: null
    }));
    createCycleCount({
      warehouseId: newWh,
      zone: newZone.trim() || "Zone A",
      assignee: newAssignee.trim() || "Warehouse Lead",
      scheduledDate: new Date().toISOString().slice(0, 10),
      status: "Scheduled",
      lines
    });
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Auditing"
        title="Cycle Counts"
        description="Run zone-by-zone physical inventory counts, track variance, and reconcile bin quantities."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
            Schedule Cycle Count
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Sessions List */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader title="Count Sessions" subtitle="Select a session to enter counts" />
          <div className="divide-y divide-slate-100">
            {cycleCounts.map((cc) => {
              const wh = warehouses.find((w) => w.id === cc.warehouseId);
              const isSelected = activeSession?.id === cc.id;
              return (
                <button
                  key={cc.id}
                  type="button"
                  onClick={() => setSelectedId(cc.id)}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    isSelected ? "bg-blue-50/70 border-l-4 border-l-blue-600" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      {cc.countNumber}
                    </span>
                    <Badge tone={statusToTone(cc.status)} dot>
                      {cc.status}
                    </Badge>
                  </div>
                  <div className="text-sm font-semibold text-slate-800 mt-1">{cc.zone}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {wh?.code} · {cc.assignee} · {cc.scheduledDate}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Active Session Worksheet */}
        <Card className="lg:col-span-2">
          {activeSession ? (
            <>
              <CardHeader
                title={`${activeSession.countNumber} — ${activeSession.zone}`}
                subtitle={`Assigned to ${activeSession.assignee} · Scheduled ${activeSession.scheduledDate}`}
                action={
                  activeSession.status !== "Completed" ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => completeCycleCount(activeSession.id, false)}
                      >
                        Close Only
                      </Button>
                      <Button
                        size="sm"
                        leftIcon={<CheckCheck className="w-3.5 h-3.5" />}
                        onClick={() => completeCycleCount(activeSession.id, true)}
                      >
                        Complete &amp; Reconcile
                      </Button>
                    </div>
                  ) : (
                    <Badge tone="success" dot>
                      {activeSession.reconciled ? "Reconciled to Stock" : "Completed"}
                    </Badge>
                  )
                }
              />

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4">SKU &amp; Product</th>
                      <th className="py-3 px-4 text-right">System Qty</th>
                      <th className="py-3 px-4 text-right">Counted Qty</th>
                      <th className="py-3 px-4 text-right">Variance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {activeSession.lines.map((line) => {
                      const prod = products.find((p) => p.id === line.productId);
                      const variance =
                        line.countedQty === null ? null : line.countedQty - line.systemQty;
                      return (
                        <tr key={line.productId}>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-slate-900">
                              {prod?.name ?? line.productId}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {prod?.sku} · Bin {prod?.binLocation}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-semibold text-slate-700">
                            {line.systemQty}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <input
                              type="number"
                              min="0"
                              disabled={activeSession.status === "Completed"}
                              value={line.countedQty === null ? "" : line.countedQty}
                              placeholder="Enter count"
                              onChange={(e) => {
                                const val =
                                  e.target.value === "" ? null : Math.max(0, Number(e.target.value));
                                updateCycleCountLine(activeSession.id, line.productId, val);
                              }}
                              className="w-28 text-right px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg disabled:bg-slate-50"
                            />
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold">
                            {variance === null ? (
                              <span className="text-slate-400">—</span>
                            ) : variance === 0 ? (
                              <span className="text-emerald-600">0</span>
                            ) : (
                              <span className={variance > 0 ? "text-blue-600" : "text-rose-600"}>
                                {variance > 0 ? `+${variance}` : variance}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-slate-500 text-sm">
              <ClipboardCheck className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              Select or schedule a cycle count session.
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Cycle Count"
        subtitle="Creates a blind/system worksheet for top SKUs in the selected warehouse."
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Warehouse
            </label>
            <select
              value={newWh}
              onChange={(e) => setNewWh(e.target.value)}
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
              Zone / Aisle Scope
            </label>
            <input
              type="text"
              required
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assignee
            </label>
            <input
              type="text"
              required
              value={newAssignee}
              onChange={(e) => setNewAssignee(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Schedule Count</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
