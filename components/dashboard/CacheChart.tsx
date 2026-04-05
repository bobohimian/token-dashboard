"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { CachePoint } from "@/lib/types";

const CacheTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg p-2.5 text-xs shadow-xl">
      <p className="font-mono text-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.name === "命中率 %" ? `${p.value}%` : Number(p.value).toLocaleString()}
        </p>
      ))}
    </div>
  );
};

export function CacheChart({ data }: { data: CachePoint[] }) {
  return (
    <div style={{ width: "100%", height: 200, minHeight: 200 }}>
    <ResponsiveContainer width="100%" height="100%" debounce={50} minHeight={200} initialDimension={{ width: 800, height: 200 }}>
      <AreaChart data={data} margin={{ top: 4, right: 48, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="cacheRead" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="hitRate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 6%)" />
        <XAxis
          dataKey="date"
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v.slice(5)}
        />
        <YAxis
          yAxisId="tokens"
          tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <YAxis
          yAxisId="rate"
          orientation="right"
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          width={40}
          allowDataOverflow
        />
        <Tooltip content={<CacheTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: "var(--font-fira-code)", paddingTop: 4 }} />
        <Area
          yAxisId="tokens"
          type="monotone"
          dataKey="cacheRead"
          name="缓存读取"
          stroke="#10b981"
          fill="url(#cacheRead)"
          strokeWidth={1.5}
        />
        <Area
          yAxisId="rate"
          type="monotone"
          dataKey="hitRate"
          name="命中率 %"
          stroke="#f59e0b"
          fill="url(#hitRate)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
    </div>
  );
}
