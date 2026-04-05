"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import type { ProviderPoint, ModelPoint } from "@/lib/types";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];

function fmtM(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(Math.round(n));
}

const PieTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-popover border border-border rounded-lg p-2.5 text-xs shadow-xl">
      <p style={{ color: d.payload.fill }} className="font-mono font-medium mb-1">{d.name}</p>
      <p className="text-muted-foreground">{fmtM(d.value)} tokens</p>
      <p className="text-muted-foreground">${Number(d.payload.cost).toFixed(4)}</p>
    </div>
  );
};

export function ProviderChart({ data }: { data: ProviderPoint[] }) {
  return (
    <div className="flex gap-4 items-center">
      <div style={{ width: 160, height: 160, minHeight: 160, flexShrink: 0 }}>
      <ResponsiveContainer width="100%" height="100%" debounce={50} minHeight={160} initialDimension={{ width: 160, height: 160 }}>
        <PieChart>
          <Pie
            data={data}
            dataKey="totalTokens"
            nameKey="provider"
            cx="50%"
            cy="50%"
            innerRadius={44}
            outerRadius={72}
            paddingAngle={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<PieTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      </div>
      <div className="flex-1 space-y-1.5">
        {data.map((d, i) => {
          const total = data.reduce((a, b) => a + b.totalTokens, 0);
          const pct = total > 0 ? ((d.totalTokens / total) * 100).toFixed(1) : "0";
          return (
            <div key={d.provider} className="flex items-center gap-2 text-xs">
              <span
                className="w-2.5 h-2.5 rounded-full flex-none"
                style={{ background: COLORS[i % COLORS.length] }}
              />
              <span className="font-mono text-foreground flex-1 truncate">{d.provider}</span>
              <span className="text-muted-foreground">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const BarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg p-2.5 text-xs shadow-xl">
      <p className="font-mono text-foreground mb-1 truncate max-w-[200px]">{label}</p>
      <p className="text-blue-400">{fmtM(payload[0]?.value)} tokens</p>
      {payload[1] && <p className="text-amber-400">${Number(payload[1].value).toFixed(4)}</p>}
    </div>
  );
};

export function ModelChart({ data }: { data: ModelPoint[] }) {
  const top = data.slice(0, 8);
  return (
    <div style={{ width: "100%", height: 220, minHeight: 220 }}>
    <ResponsiveContainer width="100%" height="100%" debounce={50} minHeight={220} initialDimension={{ width: 600, height: 220 }}>
      <BarChart
        layout="vertical"
        data={top}
        margin={{ top: 0, right: 48, left: 8, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 6%)" horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={fmtM}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="model"
          width={120}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: string) => v.length > 18 ? v.slice(0, 18) + "…" : v}
        />
        <Tooltip content={<BarTooltip />} />
        <Bar dataKey="totalTokens" fill="#3b82f6" radius={[0, 3, 3, 0]} opacity={0.9} />
      </BarChart>
    </ResponsiveContainer>
    </div>
  );
}
