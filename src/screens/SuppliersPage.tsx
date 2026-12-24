import React, { useMemo, useState } from "react";
import { Edit3, Mail, Phone, Plus, Search, Trash2, Truck } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { Supplier } from "../types/inventory";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";

export const SuppliersPage: React.FC = () => {
  const { suppliers, products, globalSearch, addSupplier, updateSupplier, deleteSupplier, setActiveScreen } =
    useInventory();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [form, setForm] = useState({
    code: "",
    name: "",
    contactName: "",
    email: "",
    phone: "",
    categoryFocus: "Electronics & Peripherals",
    leadTimeDays: "5",
    status: "Active" as Supplier["status"]
  });

  const query = (search || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query) ||
        s.contactName.toLowerCase().includes(query) ||
        s.categoryFocus.toLowerCase().includes(query)
      );
    });
  }, [suppliers, statusFilter, query]);

  const openNew = () => {
    setEditingSupplier(null);
    setForm({
      code: `SUP-${101 + suppliers.length}`,
      name: "",
      contactName: "",
      email: "",
      phone: "+1 (555) 010-2000",
      categoryFocus: "Electronics & Peripherals",
      leadTimeDays: "5",
      status: "Active"
    });
    setModalOpen(true);
  };

  const openEdit = (sup: Supplier) => {
    setEditingSupplier(sup);
    setForm({
      code: sup.code,
      name: sup.name,
      contactName: sup.contactName,
      email: sup.email,
      phone: sup.phone,
      categoryFocus: sup.categoryFocus,
      leadTimeDays: String(sup.leadTimeDays),
      status: sup.status
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingSupplier) {
      updateSupplier(editingSupplier.id, {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        contactName: form.contactName.trim() || "Account Manager",
        email: form.email.trim() || "orders@supplier.example",
        phone: form.phone.trim(),
        categoryFocus: form.categoryFocus.trim(),
        leadTimeDays: Math.max(1, Number(form.leadTimeDays) || 4),
        status: form.status
      });
    } else {
      addSupplier({
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        contactName: form.contactName.trim() || "Account Manager",
        email: form.email.trim() || "orders@supplier.example",
        phone: form.phone.trim(),
        categoryFocus: form.categoryFocus.trim(),
        leadTimeDays: Math.max(1, Number(form.leadTimeDays) || 4),
        onTimeRate: 97.0,
        status: form.status
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Vendor Network"
        title="Suppliers"
        description="Manage approved vendor contacts, lead times, on-time delivery performance, and linked SKUs."
        actions={
          <Button leftIcon={<Plus className="w-4 h-4" />} onClick={openNew}>
            Add Supplier
          </Button>
        }
      />

      <Card className="p-4 mb-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search suppliers by name, code, or contact..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(["all", "Preferred", "Active", "Under Review"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === st
                    ? "bg-[#0F172A] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st === "all" ? "All Vendors" : st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Truck className="w-6 h-6" />}
            title="No suppliers match your filter"
            description="Adjust your search term or add a new vendor to your approved supplier directory."
            actionLabel="Add Supplier"
            onAction={openNew}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sup) => {
            const skuCount = products.filter((p) => p.supplier === sup.name).length;
            return (
              <Card key={sup.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {sup.code}
                    </span>
                    <Badge tone={statusToTone(sup.status)} dot>
                      {sup.status}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A] mt-3">{sup.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{sup.categoryFocus}</p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="font-medium text-slate-800">
                      Contact: {sup.contactName}
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{sup.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{sup.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-[#F8FAFC] border border-slate-200/70 rounded-xl p-3 text-center text-xs">
                  <div>
                    <div className="text-[10px] text-slate-500">Lead Time</div>
                    <div className="font-bold text-[#0F172A] mt-0.5">{sup.leadTimeDays}d</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">On-Time</div>
                    <div className="font-bold text-[#16A34A] mt-0.5">{sup.onTimeRate}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500">SKUs</div>
                    <div className="font-bold text-[#0F172A] mt-0.5">{skuCount}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <select
                    value={sup.status}
                    aria-label={`Change status for ${sup.name}`}
                    onChange={(e) =>
                      updateSupplier(sup.id, { status: e.target.value as Supplier["status"] })
                    }
                    className="px-2.5 py-1 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700"
                  >
                    <option value="Preferred">Preferred</option>
                    <option value="Active">Active</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(sup)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                      title="Edit supplier"
                      aria-label={`Edit ${sup.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSupplier(sup.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
                      title="Delete supplier"
                      aria-label={`Delete ${sup.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveScreen("receipts")}
                    >
                      Create PO
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSupplier ? "Edit Supplier" : "Add New Supplier"}
        subtitle="Register or update a vendor for purchase receipts and SKU sourcing."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vendor Code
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
                Company Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Pacific Sensors Ltd."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Name
              </label>
              <input
                type="text"
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lead Time (Days)
              </label>
              <input
                type="number"
                min="1"
                value={form.leadTimeDays}
                onChange={(e) => setForm({ ...form, leadTimeDays: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category Focus
              </label>
              <input
                type="text"
                value={form.categoryFocus}
                onChange={(e) => setForm({ ...form, categoryFocus: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingSupplier ? "Save Changes" : "Add Supplier"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
