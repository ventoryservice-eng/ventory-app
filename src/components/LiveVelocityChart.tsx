import React, { useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";

import type { BusinessModelId } from "../types/market";

interface LiveVelocityChartProps {
  businessModel?: BusinessModelId;
  productName: string;
  seriesMap: {
    "24H": number[];
    "7D": number[];
    "30D": number[];
    "90D": number[];
  };
  liveOffset: number;
  isLive: boolean;
  onToggleLive: () => void;
}

type TimeRange = "24H" | "7D" | "30D" | "90D";

export const LiveVelocityChart: React.FC<LiveVelocityChartProps> = ({
  businessModel = "dropshipping",
  productName,
  seriesMap,
  liveOffset,
  isLive,
  onToggleLive,
}) => {
  const [range, setRange] = useState<TimeRange>("7D");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = useMemo(() => {
    const base = seriesMap[range];
    return base.map((val, idx) =>
      idx === base.length - 1 ? Math.max(50, val + liveOffset) : val
    );
  }, [seriesMap, range, liveOffset]);

  const labels = useMemo(() => {
    if (range === "24H") {
      return points.map((_, i) => `${(i * 2).toString().padStart(2, "0")}:00`);
    }
    if (range === "7D") {
      return ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Today"];
    }
    if (range === "30D") {
      return points.map((_, i) => `D${(i + 1) * 3}`);
    }
    return points.map((_, i) => `W${i + 1}`);
  }, [points, range]);

  const width = 680;
  const height = 220;
  const padLeft = 44;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minVal = Math.min(...points) * 0.85;
  const maxVal = Math.max(...points) * 1.08;
  const span = Math.max(1, maxVal - minVal);

  const coords = points.map((val, idx) => {
    const x = padLeft + (idx / Math.max(1, points.length - 1)) * plotW;
    const y = padTop + plotH - ((val - minVal) / span) * plotH;
    return { x, y, val, label: labels[idx] ?? `T${idx}` };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const activePoint = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];
  const growthPct = Math.round(
    ((points[points.length - 1] - points[0]) / Math.max(1, points[0])) * 100
  );

  const unitLabel =
    businessModel === "affiliate_marketing"
      ? "sales/day"
      : businessModel === "saas"
      ? "seats/day"
      : "orders/day";

  return (
    <section className="bg-white border border-[#E2E5F1] rounded-xl p-4 sm:p-6 min-w-0 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-1">
            <span>Real-Time Velocity</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-full sm:max-w-[280px] text-[#4338CA] font-semibold">
              {productName}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-display text-xl sm:text-2xl font-bold text-[#1E1B4B] tabular-nums">
              {activePoint.val.toLocaleString()} {unitLabel}
            </span>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#059669]">
              +{growthPct}% ({range})
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {activePoint.label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLive}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#E2E5F1] rounded-lg text-[#1E1B4B] hover:bg-[#F6F7FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLive ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#4338CA]" aria-hidden="true" />
                <span>Live Feed</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#4338CA]" aria-hidden="true" />
                <span>Paused</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-1 p-1 bg-[#F6F7FB] border border-[#E2E5F1] rounded-lg">
            {(["24H", "7D", "30D", "90D"] as TimeRange[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setRange(t);
                  setHoverIdx(null);
                }}
                className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  range === t
                    ? "bg-[#4338CA] text-white"
                    : "text-slate-600 hover:text-[#1E1B4B]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={`Order velocity chart for ${productName}`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="velocityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4338CA" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#4338CA" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + ratio * plotH;
            const gridVal = Math.round(maxVal - ratio * span);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E5F1"
                  strokeWidth="1"
                  strokeDasharray={ratio === 1 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono tabular-nums"
                >
                  {gridVal}
                </text>
              </g>
            );
          })}

          <path d={areaPath} fill="url(#velocityFill)" />
          <path
            d={linePath}
            fill="none"
            stroke="#4338CA"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={padTop + plotH}
            stroke="#C7D2FE"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="4.5"
            fill="#059669"
            stroke="#FFFFFF"
            strokeWidth="2"
          />

          {coords.map((c, idx) => (
            <g key={idx}>
              {(idx === 0 ||
                idx === coords.length - 1 ||
                idx === Math.floor(coords.length / 2)) && (
                <text
                  x={c.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {c.label}
                </text>
              )}
              <rect
                x={c.x - plotW / (coords.length * 2)}
                y={padTop}
                width={plotW / coords.length}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(idx)}
                className="cursor-crosshair"
              />
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
};
