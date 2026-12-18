import React from "react";

interface BarcodeGraphicProps {
  value: string;
  height?: number;
  className?: string;
}

export const BarcodeGraphic: React.FC<BarcodeGraphicProps> = ({
  value,
  height = 44,
  className = ""
}) => {
  // Deterministic bar pattern generated from barcode characters
  const bars: { x: number; width: number }[] = [];
  let cursor = 4;

  // Start guard
  bars.push({ x: cursor, width: 2 });
  cursor += 4;
  bars.push({ x: cursor, width: 1 });
  cursor += 3;

  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    const w1 = (code % 3) + 1;
    const gap1 = ((code >> 2) % 2) + 1;
    const w2 = ((code >> 4) % 2) + 1;
    const gap2 = ((code >> 5) % 2) + 1;

    bars.push({ x: cursor, width: w1 });
    cursor += w1 + gap1;
    bars.push({ x: cursor, width: w2 });
    cursor += w2 + gap2;
  }

  // End guard
  bars.push({ x: cursor, width: 2 });
  cursor += 4;
  bars.push({ x: cursor, width: 2 });
  cursor += 6;

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <svg
        viewBox={`0 0 ${cursor} ${height}`}
        className="w-full max-w-[200px]"
        style={{ height }}
        aria-label={`Barcode ${value}`}
      >
        <rect x="0" y="0" width={cursor} height={height} fill="#ffffff" />
        {bars.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={2}
            width={bar.width}
            height={height - 4}
            fill="#0B1D39"
          />
        ))}
      </svg>
      <span className="font-mono text-[11px] tracking-widest text-slate-600 mt-1">
        {value}
      </span>
    </div>
  );
};
