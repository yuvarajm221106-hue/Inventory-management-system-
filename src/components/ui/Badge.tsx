import React from "react";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

const TONE_MAP: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]/10 text-[#15803D] ring-[#16A34A]/25",
  warning: "bg-[#F59E0B]/10 text-[#B45309] ring-[#F59E0B]/30",
  danger: "bg-[#DC2626]/10 text-[#DC2626] ring-[#DC2626]/25",
  info: "bg-[#2563EB]/10 text-[#2563EB] ring-[#2563EB]/25",
  neutral: "bg-slate-100 text-slate-700 ring-slate-200"
};

const DOT_MAP: Record<BadgeTone, string> = {
  success: "bg-[#16A34A]",
  warning: "bg-[#F59E0B]",
  danger: "bg-[#DC2626]",
  info: "bg-[#2563EB]",
  neutral: "bg-slate-400"
};

export const Badge: React.FC<BadgeProps> = ({
  tone = "neutral",
  dot = false,
  children,
  className = ""
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${TONE_MAP[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_MAP[tone]}`} />}
      {children}
    </span>
  );
};

export function statusToTone(status: string): BadgeTone {
  switch (status) {
    case "Active":
    case "Received":
    case "Completed":
    case "Preferred":
    case "Reconciled":
      return "success";
    case "Low Stock":
    case "Partial":
    case "Pending Inspection":
    case "In Transit":
    case "In Progress":
    case "Near Capacity":
    case "Invited":
    case "Under Review":
      return "warning";
    case "Out of Stock":
    case "Maintenance":
    case "Suspended":
    case "Draft":
      return status === "Draft" ? "neutral" : "danger";
    case "Pending":
    case "Scheduled":
      return "info";
    default:
      return "neutral";
  }
}
