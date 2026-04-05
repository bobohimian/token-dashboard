"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { KpiData } from "@/lib/types";

function fmt(n: number, decimals = 0) {
  return n.toLocaleString("en-US", { maximumFractionDigits: decimals });
}
function fmtM(n: number) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

interface KpiCardsProps {
  data: KpiData;
  days?: number;
}

export function KpiCards({ data, days = 0 }: KpiCardsProps) {
  const tokenDelta = data.todayTokens - data.yesterdayTokens;
  const tokenDeltaPct =
    data.yesterdayTokens > 0
      ? (Math.abs(tokenDelta / data.yesterdayTokens) * 100).toFixed(0)
      : null;
  const tokenDeltaSign = tokenDelta >= 0 ? "+" : "-";
  const tokenDeltaColor =
    tokenDelta > 0
      ? "text-rose-400"
      : tokenDelta < 0
      ? "text-emerald-400"
      : "text-muted-foreground";

  const cards = [
    {
      label: days > 0 ? `近 ${days} 天 Token` : "累计 Token",
      value: fmtM(data.totalTokens),
      sub: `${fmt(data.totalMessages)} 条消息`,
      color: "text-blue-400",
    },
    {
      label: days > 0 ? `近 ${days} 天费用` : "累计费用",
      value: `$${data.totalCost.toFixed(2)}`,
      sub: `均 $${data.avgCostPerMessage.toFixed(4)}/条`,
      color: "text-emerald-400",
    },
    {
      label: days > 0 ? `近 ${days} 天会话` : "累计会话",
      value: fmt(data.totalSessions),
      sub: `${fmt(data.totalMessages)} 条助手消息`,
      color: "text-violet-400",
    },
    {
      label: days > 0 ? `近 ${days} 天均费/会话` : "均费用 / 会话",
      value: `$${data.totalSessions > 0 ? (data.totalCost / data.totalSessions).toFixed(3) : "0.000"}`,
      sub: `${fmtM(data.totalSessions > 0 ? Math.round(data.totalTokens / data.totalSessions) : 0)} tokens/会话`,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
      {cards.map((c) => (
        <Card
          key={c.label}
          className="p-4 bg-card border-border hover:border-primary/30 transition-colors"
        >
          <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">
            {c.label}
          </p>
          <p className={cn("text-2xl font-mono font-semibold", c.color)}>{c.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
        </Card>
      ))}

      {/* 今日 Token 数 vs 昨日 */}
      <Card className="p-4 bg-card border-border hover:border-primary/30 transition-colors">
        <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">
          今日 Token 数
        </p>
        <p className="text-2xl font-mono font-semibold text-cyan-400">
          {fmtM(data.todayTokens)}
        </p>
        <p className="text-xs mt-1 font-mono">
          {data.yesterdayTokens > 0 ? (
            <span>
              <span className={tokenDeltaColor}>
                {tokenDeltaSign}{fmtM(Math.abs(tokenDelta))}
                {tokenDeltaPct !== null && ` (${tokenDeltaSign}${tokenDeltaPct}%)`}
              </span>
              <span className="text-muted-foreground"> 较昨日</span>
            </span>
          ) : (
            <span className="text-muted-foreground">
              昨日 {fmtM(data.yesterdayTokens)}
            </span>
          )}
        </p>
      </Card>
    </div>
  );
}
