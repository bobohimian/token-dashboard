"use client";

import { useRef, useState, useEffect } from "react";
import type { HeatmapCell } from "@/lib/types";

interface Props {
  data: HeatmapCell[];
  days: number;
}

interface TooltipState {
  x: number;
  y: number;
  date: string;
  hour: number;
  tokens: number;
  cost: number;
}

// Layout constants
const CELL_W = 13;
const CELL_H = 13;
const GAP = 1;
const LABEL_W = 28;  // left column: hour labels
const DATE_H = 40;   // top row: date labels (vertical text)

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_LABELS_SHOW = new Set([0, 3, 6, 9, 12, 15, 18, 21]);

const LEVEL_COLORS = [
  "rgba(255,255,255,0.04)",  // 0: no activity
  "rgba(120,53,15,0.75)",    // 1: very dark amber-brown
  "rgba(180,83,9,0.90)",     // 2: dark orange
  "rgba(217,119,6,1.00)",    // 3: amber
  "rgba(245,158,11,1.00)",   // 4: bright amber
  "rgba(251,191,36,1.00)",   // 5: gold (peak)
];

function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function fmtK(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

export function HeatmapChart({ data, days }: Props) {
  const outerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // Build lookup: "date:hour" → cell
  const lookup = new Map<string, HeatmapCell>();
  for (const cell of data) {
    lookup.set(`${cell.date}:${cell.hour}`, cell);
  }

  // Full date range: oldest first (left=old, right=today)
  const allDates: string[] = [];
  const beijingNow = new Date(Date.now() + 8 * 60 * 60 * 1000);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(beijingNow.getTime() - i * 24 * 60 * 60 * 1000);
    allDates.push(d.toISOString().slice(0, 10));
  }

  // Auto-scroll to rightmost (most recent) on mount and when days/data changes
  useEffect(() => {
    requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
      }
    });
  }, [days, data]);

  // Quantile thresholds over non-zero values
  const nonZero = data
    .filter((c) => c.tokens > 0)
    .map((c) => c.tokens)
    .sort((a, b) => a - b);
  const thresholds = [
    percentile(nonZero, 20),
    percentile(nonZero, 40),
    percentile(nonZero, 60),
    percentile(nonZero, 80),
  ];

  function getLevel(tokens: number): number {
    if (tokens <= 0) return 0;
    for (let i = 0; i < thresholds.length; i++) {
      if (tokens <= thresholds[i]) return i + 1;
    }
    return 5;
  }

  // Show a date label every N columns to avoid crowding
  const step = days <= 7 ? 1 : days <= 14 ? 2 : days <= 30 ? 5 : days <= 60 ? 7 : 10;
  // For very tight spacing (≤14 days), show only "DD" to fit in 14px columns
  const labelText = (date: string) => days <= 14 ? date.slice(8) : date.slice(5);

  function handleMouseEnter(
    e: React.MouseEvent,
    date: string,
    hour: number,
    tokens: number,
    cost: number
  ) {
    const outerRect = outerRef.current?.getBoundingClientRect();
    if (!outerRect) return;
    setTooltip({
      x: e.clientX - outerRect.left,
      y: e.clientY - outerRect.top,
      date,
      hour,
      tokens,
      cost,
    });
  }

  if (!days) {
    return (
      <div className="flex items-center justify-center h-40 text-xs text-muted-foreground">
        暂无数据
      </div>
    );
  }

  return (
    <div ref={outerRef} className="relative select-none">
      {/* Scrollable container */}
      <div ref={scrollRef} className="overflow-x-auto">
        <div style={{ width: "max-content", minWidth: "100%" }}>

          {/* ── Date header row ── */}
          <div
            className="flex"
            style={{ paddingLeft: LABEL_W, marginBottom: GAP }}
          >
            {allDates.map((date, idx) => (
              <div
                key={date}
                style={{
                  width: CELL_W + GAP,
                  flexShrink: 0,
                  height: DATE_H,
                  position: "relative",
                  overflow: "visible",
                }}
              >
                {idx % step === 0 && (
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: 4,
                      fontSize: 9,
                      lineHeight: 1,
                      color: "oklch(0.55 0 0)",
                      fontFamily: "var(--font-fira-code, monospace)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {labelText(date)}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* ── Hour rows ── */}
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="flex items-center"
              style={{ marginBottom: GAP }}
            >
              {/* Sticky hour label */}
              <div
                className="sticky left-0 z-10 flex-none bg-card flex items-center justify-end pr-1.5"
                style={{ width: LABEL_W, height: CELL_H }}
              >
                {HOUR_LABELS_SHOW.has(hour) && (
                  <span
                    className="font-mono text-muted-foreground"
                    style={{ fontSize: 9 }}
                  >
                    {String(hour).padStart(2, "0")}
                  </span>
                )}
              </div>

              {/* Date cells */}
              {allDates.map((date) => {
                const cell = lookup.get(`${date}:${hour}`);
                const tokens = cell?.tokens ?? 0;
                const cost = cell?.cost ?? 0;
                const level = getLevel(tokens);
                return (
                  <div
                    key={date}
                    style={{
                      width: CELL_W,
                      height: CELL_H,
                      marginRight: GAP,
                      backgroundColor: LEVEL_COLORS[level],
                      borderRadius: 2,
                      flexShrink: 0,
                      cursor: "default",
                    }}
                    onMouseEnter={(e) =>
                      handleMouseEnter(e, date, hour, tokens, cost)
                    }
                    onMouseLeave={() => setTooltip(null)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-20 bg-popover border border-border rounded-md px-2.5 py-1.5 text-xs font-mono shadow-lg"
          style={{
            left: tooltip.x,
            top: tooltip.y - 10,
            transform: "translateX(-50%) translateY(-100%)",
          }}
        >
          <div className="text-muted-foreground mb-0.5">
            {tooltip.date} {String(tooltip.hour).padStart(2, "0")}:00
          </div>
          <div className="text-foreground">{fmtK(tooltip.tokens)} tokens</div>
          <div className="text-emerald-400">${tooltip.cost.toFixed(4)}</div>
        </div>
      )}

      {/* Legend */}
      <div
        className="flex items-center gap-2 mt-3"
        style={{ paddingLeft: LABEL_W }}
      >
        <span className="text-[10px] text-muted-foreground">少</span>
        {LEVEL_COLORS.slice(1).map((color, i) => (
          <div
            key={i}
            className="rounded-[2px]"
            style={{ width: 14, height: 14, backgroundColor: color }}
          />
        ))}
        <span className="text-[10px] text-muted-foreground">多</span>
      </div>
    </div>
  );
}
