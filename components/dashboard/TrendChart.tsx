"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { DailyPoint } from "@/lib/types";

interface TrendChartProps {
  data: DailyPoint[];
}

function fmtM(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const totalTokens = payload
    .filter((p: any) => p.name !== "费用 ($)")
    .reduce((sum: number, p: any) => sum + (Number(p.value) || 0), 0);
  return (
    <div className="bg-popover border border-border rounded-lg p-3 text-xs shadow-xl">
      <p className="font-mono text-foreground mb-1.5">{label}</p>
      <p className="flex gap-4 justify-between font-mono text-foreground border-b border-border/40 pb-1 mb-1">
        <span>合计</span>
        <span>{fmtM(totalTokens)}</span>
      </p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="flex gap-4 justify-between">
          <span>{p.name}</span>
          <span className="font-mono">
            {p.name === "费用 ($)"
              ? `$${Number(p.value).toFixed(4)}`
              : fmtM(p.value)}
          </span>
        </p>
      ))}
    </div>
  );
};

export function TrendChart({ data }: TrendChartProps) {
  return (
    <div style={{ width: "100%", height: 240, minHeight: 240 }}>
    <ResponsiveContainer width="100%" height="100%" debounce={50} minHeight={240} initialDimension={{ width: 800, height: 240 }}>
      <ComposedChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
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
          tickFormatter={fmtM}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        <YAxis
          yAxisId="cost"
          orientation="right"
          tickFormatter={(v) => `$${v.toFixed(1)}`}
          tick={{ fill: "oklch(0.62 0 0)", fontSize: 10, fontFamily: "var(--font-fira-code)" }}
          tickLine={false}
          axisLine={false}
          width={44}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, fontFamily: "var(--font-fira-code)", paddingTop: 8 }}
        />
        <Bar yAxisId="tokens" dataKey="cacheRead" name="缓存读" stackId="a" fill="#6366f1" opacity={0.70} radius={[0,0,0,0]} />
        <Bar yAxisId="tokens" dataKey="cacheWrite" name="缓存写" stackId="a" fill="#8b5cf6" opacity={0.70} radius={[0,0,0,0]} />
        <Bar yAxisId="tokens" dataKey="inputTokens" name="输入" stackId="a" fill="#3b82f6" opacity={0.85} radius={[0,0,0,0]} />
        <Bar yAxisId="tokens" dataKey="outputTokens" name="输出" stackId="a" fill="#10b981" opacity={0.85} radius={[2,2,0,0]} />
        <Line
          yAxisId="cost"
          type="monotone"
          dataKey="cost"
          name="费用 ($)"
          stroke="#f59e0b"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
    </div>
  );
}
