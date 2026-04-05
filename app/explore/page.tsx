"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Download, Loader2 } from "lucide-react";
import { QueryBuilder } from "@/components/explore/QueryBuilder";
import { ResultsTable } from "@/components/explore/ResultsTable";
import type { QueryConfig, QueryResult } from "@/lib/types";

const DEFAULT_CONFIG: QueryConfig = {
  view: "messages",
  fields: [],
  filters: [],
  sortField: "cost",
  sortDir: "DESC",
  limit: 100,
};

function configToParams(c: QueryConfig): URLSearchParams {
  const p = new URLSearchParams();
  p.set("view", c.view);
  p.set("sort", c.sortField);
  p.set("dir", c.sortDir);
  p.set("limit", String(c.limit));
  if (c.fields.length > 0) p.set("fields", c.fields.join(","));
  if (c.filters.length > 0) p.set("filters", JSON.stringify(c.filters));
  if (c.timePreset) p.set("time", c.timePreset);
  return p;
}

function paramsToConfig(p: URLSearchParams): QueryConfig {
  try {
    const view = (p.get("view") as QueryConfig["view"]) || DEFAULT_CONFIG.view;
    const sortField = p.get("sort") || DEFAULT_CONFIG.sortField;
    const sortDir = (p.get("dir") as "ASC" | "DESC") || DEFAULT_CONFIG.sortDir;
    const limit = Number(p.get("limit")) || DEFAULT_CONFIG.limit;
    const fieldsRaw = p.get("fields");
    const fields = fieldsRaw ? fieldsRaw.split(",").filter(Boolean) : [];
    const filtersRaw = p.get("filters");
    const filters = filtersRaw ? JSON.parse(filtersRaw) : [];
    const timePreset = p.get("time") || undefined;
    return { view, fields, filters, sortField, sortDir, limit, timePreset };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function ExploreInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialised = useRef(false);

  const [config, setConfig] = useState<QueryConfig>(() => {
    if (typeof window !== "undefined" && searchParams.toString()) {
      return paramsToConfig(searchParams);
    }
    return DEFAULT_CONFIG;
  });
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync config → URL (debounced to avoid thrash)
  useEffect(() => {
    if (!initialised.current) {
      initialised.current = true;
      return;
    }
    const params = configToParams(config);
    router.replace(`/explore?${params.toString()}`, { scroll: false });
  }, [config, router]);

  const runQuery = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [config]);

  const exportCsv = useCallback(() => {
    if (!result) return;
    const header = result.columns.join(",");
    const rows = result.rows.map((r) =>
      result.columns
        .map((c) => {
          const v = r[c];
          if (v === null || v === undefined) return "";
          const s = String(v);
          return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `opencode-explore-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result]);

  return (
    <div className="p-6 space-y-4 max-w-screen-xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-mono font-semibold text-foreground">数据探索</h1>
          <p className="text-xs text-muted-foreground mt-0.5">可视化查询构建器</p>
        </div>
        <div className="flex gap-2">
          {result && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs font-mono"
              onClick={exportCsv}
            >
              <Download className="w-3.5 h-3.5" />
              导出 CSV
            </Button>
          )}
          <Button
            size="sm"
            className="gap-1.5 text-xs font-mono"
            onClick={runQuery}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            执行
          </Button>
        </div>
      </div>

      <QueryBuilder config={config} onChange={setConfig} />

      {error && (
        <Card className="p-3 border-red-500/30 bg-red-950/20">
          <p className="text-xs text-red-400 font-mono">{error}</p>
        </Card>
      )}

      {result && (
        <Card className="bg-card border-border overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border">
            <p className="text-xs font-mono text-muted-foreground">
              {result.total.toLocaleString()} rows
            </p>
            <div className="flex gap-1.5 flex-wrap justify-end">
              {result.columns.map((c) => (
                <Badge key={c} variant="secondary" className="text-[10px] font-mono">
                  {c}
                </Badge>
              ))}
            </div>
          </div>
          <ResultsTable result={result} />
        </Card>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreInner />
    </Suspense>
  );
}
