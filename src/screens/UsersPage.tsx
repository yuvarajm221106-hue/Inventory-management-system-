import React, { useState } from "react";
import { ShieldCheck, UserPlus, Users } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { TeamMember } from "../types/inventory";
import { PageHeader } from "../components/ui/PageHeader";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge, statusToTone } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

const ROLES: TeamMember["role"][] = [
  "Admin",
  "Warehouse Manager",
  "Inventory Clerk",
  "Auditor",
  "Viewer"
];

export const UsersPage: React.FC = () => {
  const { teamMembers, warehouses, inviteTeamMember, updateTeamMember } =
    useInventory();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "Inventory Clerk" as TeamMember["role"],
    warehouseCode: warehouses[0]?.code ?? "SEA-01"
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    inviteTeamMember({
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      warehouseCode: form.warehouseCode
    });
    setForm({
      name: "",
      email: "",
      role: "Inventory Clerk",
      warehouseCode: warehouses[0]?.code ?? "SEA-01"
    });
    setModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Access Control"
        title="User Management"
        description="Manage role-based access, facility assignments, and team member status across StockFlow."
        actions={
          <Button leftIcon={<UserPlus className="w-4 h-4" />} onClick={() => setModalOpen(true)}>
            Invite Team Member
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Seats</div>
            <div className="text-xl font-bold text-[#0F172A]">{teamMembers.length}</div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Active Operators</div>
            <div className="text-xl font-bold text-[#0F172A]">
              {teamMembers.filter((m) => m.status === "Active").length}
            </div>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/10 text-[#B45309] flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500">Pending Invites</div>
            <div className="text-xl font-bold text-[#0F172A]">
              {teamMembers.filter((m) => m.status === "Invited").length}
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Team Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Assigned Hub</th>
                <th className="py-3 px-4">Last Activity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamMembers.map((member) => {
                const initials = member.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <tr key={member.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <div className="font-semibold text-[#0F172A]">{member.name}</div>
                          <div className="text-xs text-slate-500">{member.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={member.role}
                        aria-label={`Role for ${member.name}`}
                        onChange={(e) =>
                          updateTeamMember(member.id, {
                            role: e.target.value as TeamMember["role"]
                          })
                        }
                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg bg-white text-slate-700"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700">
                      {member.warehouseCode}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">{member.lastActive}</td>
                    <td className="py-3.5 px-4">
                      <Badge tone={statusToTone(member.status)} dot>
                        {member.status}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateTeamMember(member.id, {
                            status: member.status === "Suspended" ? "Active" : "Suspended"
                          })
                        }
                      >
                        {member.status === "Suspended" ? "Restore" : "Suspend"}
                      </Button>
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
        title="Invite Team Member"
        subtitle="Provision role-based access for your StockFlow workspace."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Samira Patel"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="samira.patel@stockflow.example"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as TeamMember["role"] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Primary Warehouse
              </label>
              <select
                value={form.warehouseCode}
                onChange={(e) => setForm({ ...form, warehouseCode: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="ALL">ALL Hubs</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.code}>
                    {w.code} — {w.city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
