import React, { useState } from "react";
import { MonthlyMovement } from "../../types/inventory";

export const MovementBarChart: React.FC<{ data: MonthlyMovement[] }> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.flatMap((d) => [d.inbound, d.outbound]), 1);

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-5 mb-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" /> Inbound Units
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-navy-900" /> Outbound Units
        </span>
      </div>

      <div className="grid grid-cols-6 gap-3 sm:gap-5 items-end h-52 pt-4 border-b border-slate-200 pb-2 relative">
        {data.map((item, idx) => {
          const inPct = Math.round((item.inbound / maxVal) * 100);
          const outPct = Math.round((item.outbound / maxVal) * 100);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.month}
              className="flex flex-col items-center h-full justify-end relative group"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <div className="absolute -top-2 z-10 bg-navy-900 text-white text-[11px] rounded-lg px-2.5 py-1.5 shadow-elevated whitespace-nowrap pointer-events-none">
                  <div className="font-semibold">{item.month} 2026</div>
                  <div>In: {item.inbound.toLocaleString()} · Out: {item.outbound.toLocaleString()}</div>
                </div>
              )}
              <div className="w-full flex items-end justify-center gap-1.5 h-40">
                <div
                  className="w-3 sm:w-4 bg-blue-600 rounded-t-md transition-all duration-300 hover:bg-blue-500"
                  style={{ height: `${inPct}%` }}
                />
                <div
                  className="w-3 sm:w-4 bg-navy-900 rounded-t-md transition-all duration-300 hover:bg-navy-700"
                  style={{ height: `${outPct}%` }}
                />
              </div>
              <span className="text-xs font-medium text-slate-500 mt-2">{item.month}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export const DonutChart: React.FC<{
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}> = ({ slices, centerLabel, centerValue }) => {
  const total = slices.reduce((s, d) => s + d.value, 0) || 1;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-40 h-40 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="16"
          />
          {slices.map((slice) => {
            const dash = (slice.value / total) * circumference;
            const dashArray = `${dash} ${circumference - dash}`;
            const dashOffset = -offset;
            offset += dash;
            return (
              <circle
                key={slice.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="16"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[11px] font-medium text-slate-500">{centerLabel}</span>
          <span className="text-lg font-bold text-slate-900">{centerValue}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {slices.map((slice) => {
          const pct = Math.round((slice.value / total) * 100);
          return (
            <div key={slice.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="font-medium text-slate-700">{slice.label}</span>
              </div>
              <div className="text-slate-500 font-medium">
                {slice.value.toLocaleString()} <span className="text-slate-400">({pct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ValuationLineChart: React.FC<{ data: MonthlyMovement[] }> = ({ data }) => {
  const maxK = Math.max(...data.map((d) => d.valuationK), 1);
  const minK = Math.min(...data.map((d) => d.valuationK), 0) * 0.85;
  const span = maxK - minK || 1;
  const width = 420;
  const height = 160;
  const padX = 24;
  const padY = 18;

  const points = data.map((d, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(data.length - 1, 1);
    const y = height - padY - ((d.valuationK - minK) / span) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="sfAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#sfAreaGrad)" />
        <path d={linePath} fill="none" stroke="#2563EB" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p) => (
          <g key={p.month}>
            <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#2563EB" strokeWidth="2.5" />
            <text x={p.x} y={height - 2} textAnchor="middle" className="fill-slate-500 text-[10px]">
              {p.month}
            </text>
            <text x={p.x} y={p.y - 10} textAnchor="middle" className="fill-slate-700 text-[10px] font-semibold">
              ${p.valuationK}k
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
