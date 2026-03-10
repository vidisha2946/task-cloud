"use client";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
}

export function Sparkline({ data, width = 90, height = 28, color = "hsl(var(--primary))" }: SparklineProps) {
  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 3;

  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * (width - pad * 2) + pad,
    y: height - pad - ((v - min) / range) * (height - pad * 2),
  }));

  const polyline = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const area = [
    `M ${pts[0].x},${height}`,
    ...pts.map((p) => `L ${p.x},${p.y}`),
    `L ${pts[pts.length - 1].x},${height}`,
    "Z",
  ].join(" ");

  const id = `sg-${data.join("-").slice(0, 16)}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      {/* Area */}
      <path d={area} fill={`url(#${id})`} />
      {/* Line */}
      <polyline
        points={polyline}
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Last-point dot */}
      <circle
        cx={pts[pts.length - 1].x}
        cy={pts[pts.length - 1].y}
        r="3"
        fill={color}
      />
    </svg>
  );
}

/** Deterministic 7-day trend ending at `endValue` */
export function generateTrend(endValue: number, length = 7): number[] {
  if (endValue === 0) return Array(length).fill(0);
  const pattern = [0.55, 0.68, 0.75, 0.62, 0.82, 0.88, 1.0];
  return pattern.slice(0, length).map((f, i) =>
    i === length - 1 ? endValue : Math.max(0, Math.round(endValue * f))
  );
}
