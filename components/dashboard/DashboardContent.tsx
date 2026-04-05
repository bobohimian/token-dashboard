"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KpiCards } from "@/components/dashboard/KpiCards";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { ProviderChart, ModelChart } from "@/components/dashboard/ProviderModelCharts";
import { CacheChart } from "@/components/dashboard/CacheChart";
import { SessionTable } from "@/components/dashboard/SessionTable";
import { HeatmapChart } from "@/components/dashboard/HeatmapChart";
import type { KpiData, DailyPoint, ProviderPoint, ModelPoint, CachePoint, SessionRow, HeatmapCell } from "@/lib/types";

const HEATMAP_DAYS = 90;

// ── Helpers ──────────────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-widest mb-3">
      {children}
    </h2>
  );
}

function CollapsibleSectionTitle({
  children,
  open,
  onToggle,
}: {
  children: React.ReactNode;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex items-center justify-between w-full group"
      style={{ marginBottom: open ? 12 : 0 }}
    >
      <h2 className="text-xs font-mono font-semibold text-muted-foreground uppercase tracking-widest group-hover:text-foreground transition-colors">
        {children}
      </h2>
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        className="text-muted-foreground group-hover:text-foreground flex-none"
        style={{
          transform: open ? "rotate(0deg)" : "rotate(-90deg)",
          transition: "transform 0.2s ease",
        }}
      >
        <path
          d="M3 5l4 4 4-4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function Shimmer({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-white/[0.04] rounded ${className ?? ""}`} />;
}

function KpiSkeleton() {
  return (
    <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="p-4 bg-card border border-border rounded-xl space-y-2">
          <Shimmer className="h-3 w-24" />
          <Shimmer className="h-7 w-32" />
          <Shimmer className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton({ h = 240 }: { h?: number }) {
  return (
    <div className="animate-pulse space-y-2" style={{ height: h }}>
      <div className="flex items-end gap-1 h-full pb-4">
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-white/[0.04] rounded-sm"
            style={{ height: `${30 + Math.sin(i * 0.8) * 20 + Math.random() * 30}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function HeatmapSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex gap-[1px]" style={{ marginLeft: 28 }}>
        {Array.from({ length: 60 }).map((_, j) => (
          <div key={j} className="flex-1 bg-white/[0.04] rounded-[2px]" style={{ height: 8 }} />
        ))}
      </div>
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="flex gap-[1px] mt-[1px]" style={{ marginLeft: 28 }}>
          {Array.from({ length: 60 }).map((_, j) => (
            <div key={j} className="flex-1 bg-white/[0.04] rounded-[2px]" style={{ height: 13 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function ProviderModelSkeleton() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <div className="p-4 bg-card border border-border rounded-xl">
        <Shimmer className="h-3 w-36 mb-4" />
        <div className="flex gap-4 items-center">
          <div className="w-[160px] h-[160px] rounded-full border-[24px] border-white/[0.04] animate-pulse flex-none" />
          <div className="flex-1 space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-white/[0.07] animate-pulse flex-none" />
                <Shimmer className="h-2.5 flex-1" />
                <Shimmer className="h-2.5 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="p-4 bg-card border border-border rounded-xl">
        <Shimmer className="h-3 w-40 mb-4" />
        <div className="space-y-2.5">
          {[90, 75, 65, 55, 45, 35, 28, 20].map((w, i) => (
            <div key={i} className="flex items-center gap-2">
              <Shimmer className="h-2.5 w-24 flex-none" />
              <div className="h-5 bg-white/[0.04] animate-pulse rounded-sm" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-0">
      <div className="flex gap-4 px-4 py-2 border-b border-border">
        {[8, 20, 12, 8, 10, 8, 12].map((w, i) => (
          <div key={i} className="animate-pulse bg-white/[0.04] rounded h-2.5" style={{ width: `${w * 6}px` }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-3 border-b border-border/50">
          <Shimmer className="h-3 w-4 flex-none" />
          <div className="flex-1 space-y-1">
            <Shimmer className="h-2.5 w-48" />
            <Shimmer className="h-2 w-20" />
          </div>
          <Shimmer className="h-5 w-28 flex-none" />
          <Shimmer className="h-3 w-8 flex-none" />
          <Shimmer className="h-3 w-16 flex-none" />
          <Shimmer className="h-3 w-14 flex-none" />
          <Shimmer className="h-3 w-20 flex-none" />
        </div>
      ))}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function DashboardContent() {
  const [kpi, setKpi] = useState<KpiData | null>(null);
  const [trendDays, setTrendDaysState] = useState<string>(
    () => localStorage.getItem("dashboard_trend_days") ?? "90"
  );
  const [cacheOpen, setCacheOpen] = useState(false);

  function setTrendDays(v: string) {
    setTrendDaysState(v);
    localStorage.setItem("dashboard_trend_days", v);
  }

  const [trend, setTrend] = useState<DailyPoint[]>([]);
  const [providers, setProviders] = useState<ProviderPoint[]>([]);
  const [models, setModels] = useState<ModelPoint[]>([]);
  const [cache, setCache] = useState<CachePoint[]>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapCell[]>([]);
  const [heatmapLoading, setHeatmapLoading] = useState(true);

  // Static / fixed-period fetches — run once on mount
  useEffect(() => {
    fetch("/api/dashboard/providers").then((r) => r.json()).then(setProviders);
    fetch("/api/dashboard/models").then((r) => r.json()).then(setModels);
    fetch("/api/dashboard/sessions").then((r) => r.json()).then(setSessions);
    // Heatmap is always 90 days, independent of the tab selector
    fetch(`/api/dashboard/heatmap?days=${HEATMAP_DAYS}`)
      .then((r) => r.json())
      .then((d) => { setHeatmap(d); setHeatmapLoading(false); });
  }, []);

  // Period-sensitive fetches — re-run when tab changes
  useEffect(() => {
    setKpi(null);
    fetch(`/api/dashboard?days=${trendDays}`).then((r) => r.json()).then(setKpi);
    fetch(`/api/dashboard/trend?days=${trendDays}`).then((r) => r.json()).then(setTrend);
    fetch(`/api/dashboard/cache?days=${trendDays}`).then((r) => r.json()).then(setCache);
  }, [trendDays]);

  const days = Number(trendDays);

  return (
    <div className="p-6 space-y-6 max-w-screen-xl">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-mono font-semibold text-foreground">数据总览</h1>
          <p className="text-xs text-muted-foreground mt-0.5">LLM Token 用量概览</p>
        </div>
        <Tabs value={trendDays} onValueChange={setTrendDays}>
          <TabsList className="h-7 text-xs">
            <TabsTrigger value="7" className="h-5 px-2 text-xs">7天</TabsTrigger>
            <TabsTrigger value="30" className="h-5 px-2 text-xs">30天</TabsTrigger>
            <TabsTrigger value="60" className="h-5 px-2 text-xs">60天</TabsTrigger>
            <TabsTrigger value="90" className="h-5 px-2 text-xs">90天</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* KPI 卡片 */}
      {!kpi ? <KpiSkeleton /> : <KpiCards data={kpi} days={days} />}

      {/* 趋势图 */}
      <Card className="p-4 bg-card border-border">
        <SectionTitle>Token 与费用趋势</SectionTitle>
        {!trend.length ? <ChartSkeleton h={240} /> : <TrendChart data={trend} />}
      </Card>

      {/* 缓存命中率（可折叠，默认收起） */}
      <Card className="p-4 bg-card border-border">
        <CollapsibleSectionTitle open={cacheOpen} onToggle={() => setCacheOpen((v) => !v)}>
          缓存命中率
        </CollapsibleSectionTitle>
        {cacheOpen && (
          !cache.length ? <ChartSkeleton h={200} /> : <CacheChart data={cache} />
        )}
      </Card>

      {/* 每小时热力图（固定 90 天，不随 Tab 联动） */}
      <Card className="p-4 bg-card border-border">
        <SectionTitle>每日 Token 热力图（近 90 天·按小时）</SectionTitle>
        {heatmapLoading ? <HeatmapSkeleton /> : <HeatmapChart data={heatmap} days={HEATMAP_DAYS} />}
      </Card>

      {/* 供应商 + 模型 */}
      {!providers.length || !models.length ? (
        <ProviderModelSkeleton />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <Card className="p-4 bg-card border-border">
            <SectionTitle>供应商分布</SectionTitle>
            <ProviderChart data={providers} />
          </Card>
          <Card className="p-4 bg-card border-border">
            <SectionTitle>Token 用量最多的模型</SectionTitle>
            <ModelChart data={models} />
          </Card>
        </div>
      )}

      {/* 会话排行 */}
      <Card className="p-4 bg-card border-border">
        <SectionTitle>Token 用量最高的会话</SectionTitle>
        {!sessions.length ? <TableSkeleton rows={8} /> : <SessionTable data={sessions} />}
      </Card>
    </div>
  );
}
