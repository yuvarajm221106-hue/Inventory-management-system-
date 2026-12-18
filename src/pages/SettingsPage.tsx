import React, { useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { WorkspaceSettings } from "../types/inventory";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useInventory();
  const [form, setForm] = useState<WorkspaceSettings>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Configuration"
        title="Workspace Settings"
        description="Configure valuation accounting rules, barcode defaults, inventory guardrails, and demo environment controls."
        actions={
          <Button
            variant="outline"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={resetDemoData}
          >
            Reset Sample Data
          </Button>
        }
      />

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title="Organization & Accounting"
            subtitle="Core tenant identification and valuation preferences"
          />
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Organization Name
              </label>
              <input
                type="text"
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reporting Currency
              </label>
              <select
                value={form.currency}
                onChange={(e) =>
                  setForm({ ...form, currency: e.target.value as WorkspaceSettings["currency"] })
                }
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cost Valuation Method
                </label>
                <select
                  value={form.valuationMethod}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      valuationMethod: e.target.value as WorkspaceSettings["valuationMethod"]
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  <option value="Weighted Average">Weighted Average</option>
                  <option value="FIFO">FIFO</option>
                  <option value="LIFO">LIFO</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Default Barcode Symbology
                </label>
                <select
                  value={form.defaultBarcodeFormat}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      defaultBarcodeFormat: e.target.value as WorkspaceSettings["defaultBarcodeFormat"]
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                >
                  <option value="EAN-13">EAN-13</option>
                  <option value="UPC-A">UPC-A</option>
                  <option value="CODE-128">CODE-128</option>
                </select>
              </div>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <CardHeader
              title="Operational Guardrails"
              subtitle="Control stock integrity rules and threshold alerts"
            />
            <div className="p-5 space-y-4">
              {[
                {
                  key: "lowStockAlertEmails" as const,
                  title: "Automated Low-Stock Alert Digests",
                  desc: "Flag SKUs immediately when warehouse total drops below reorder point."
                },
                {
                  key: "strictTransferCheck" as const,
                  title: "Strict Transfer Stock Verification",
                  desc: "Prevent scheduling transfers exceeding available stock at the source hub."
                },
                {
                  key: "requireAdjustmentNotes" as const,
                  title: "Mandatory Audit Notes on Adjustments",
                  desc: "Require operators to enter a written reason before saving manual variances."
                }
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-start justify-between gap-4 p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0F172A]">{toggle.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{toggle.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={form[toggle.key]}
                    onChange={(e) => setForm({ ...form, [toggle.key]: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="px-5 py-4 border-t border-slate-100 flex justify-end">
            <Button type="submit" leftIcon={<Save className="w-4 h-4" />}>
              Save Workspace Settings
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};
