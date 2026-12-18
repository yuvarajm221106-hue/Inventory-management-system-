import React from "react";
import { Card } from "./Card";

interface KpiCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaPositive?: boolean;
  subtitle: string;
  icon: React.ReactNode;
  accentClass?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  delta,
  deltaPositive = true,
  subtitle,
  icon,
  accentClass = "bg-blue-50 text-blue-600"
}) => {
  return (
    <Card className="p-5 hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accentClass}`}>
          {icon}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs">
        {delta && (
          <span
            className={`font-semibold px-1.5 py-0.5 rounded ${
              deltaPositive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {delta}
          </span>
        )}
        <span className="text-slate-500 truncate">{subtitle}</span>
      </div>
    </Card>
  );
};
