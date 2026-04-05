"use client";

import { useId } from "react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { VIEWS, TIME_PRESETS } from "@/lib/view-defs";
import type { QueryConfig, FilterRow, FilterOperator, ViewName } from "@/lib/types";

const OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "=", label: "=" },
  { value: "!=", label: "≠" },
  { value: ">", label: ">" },
  { value: ">=", label: ">=" },
  { value: "<", label: "<" },
  { value: "<=", label: "<=" },
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "not contains" },
];

const SORT_DIRS = [
  { value: "DESC", label: "DESC" },
  { value: "ASC", label: "ASC" },
];

const LIMITS = [25, 50, 100, 250, 500, 1000];

interface QueryBuilderProps {
  config: QueryConfig;
  onChange: (c: QueryConfig) => void;
}

export function QueryBuilder({ config, onChange }: QueryBuilderProps) {
  const id = useId();
  const viewDef = VIEWS[config.view];

  function setView(v: string | null) {
    if (!v) return;
    const view = v as ViewName;
    onChange({
      ...config,
      view,
      fields: [],
      filters: [],
      sortField: VIEWS[view].fields[0]?.key || "",
    });
  }

  function toggleField(key: string) {
    const fields = config.fields.includes(key)
      ? config.fields.filter((f) => f !== key)
      : [...config.fields, key];
    onChange({ ...config, fields });
  }

  function addFilter() {
    const newFilter: FilterRow = {
      id: crypto.randomUUID(),
      field: viewDef.fields[0]?.key || "",
      operator: "=",
      value: "",
    };
    onChange({ ...config, filters: [...config.filters, newFilter] });
  }

  function updateFilter(id: string, patch: Partial<FilterRow>) {
    onChange({
      ...config,
      filters: config.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    });
  }

  function removeFilter(id: string) {
    onChange({ ...config, filters: config.filters.filter((f) => f.id !== id) });
  }

  return (
    <Card className="p-4 bg-card border-border space-y-4">
      {/* View selector + Sort + Limit */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Label className="text-xs font-mono text-muted-foreground">View</Label>
          <Select value={config.view} onValueChange={setView}>
            <SelectTrigger className="h-7 text-xs font-mono w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(VIEWS) as ViewName[]).map((v) => (
                <SelectItem key={v} value={v} className="text-xs font-mono">
                  {VIEWS[v].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-xs font-mono text-muted-foreground">Sort</Label>
          <Select
            value={config.sortField}
            onValueChange={(v) => v && onChange({ ...config, sortField: v })}
          >
            <SelectTrigger className="h-7 text-xs font-mono w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {viewDef.fields.map((f) => (
                <SelectItem key={f.key} value={f.key} className="text-xs font-mono">
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={config.sortDir}
            onValueChange={(v) => v && onChange({ ...config, sortDir: v as "ASC" | "DESC" })}
          >
            <SelectTrigger className="h-7 text-xs font-mono w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_DIRS.map((d) => (
                <SelectItem key={d.value} value={d.value} className="text-xs font-mono">
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-xs font-mono text-muted-foreground">Limit</Label>
          <Select
            value={String(config.limit)}
            onValueChange={(v) => v && onChange({ ...config, limit: Number(v) })}
          >
            <SelectTrigger className="h-7 text-xs font-mono w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LIMITS.map((l) => (
                <SelectItem key={l} value={String(l)} className="text-xs font-mono">
                  {l}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Field picker */}
      <div>
        <p className="text-xs font-mono text-muted-foreground mb-2">
          Fields{" "}
          <span className="text-[10px]">(select all → empty selection)</span>
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {viewDef.fields.map((f) => (
            <label
              key={f.key}
              htmlFor={`${id}-${f.key}`}
              className="flex items-center gap-1.5 cursor-pointer"
            >
              <Checkbox
                id={`${id}-${f.key}`}
                checked={
                  config.fields.length === 0 || config.fields.includes(f.key)
                }
                onCheckedChange={() => toggleField(f.key)}
                className="w-3.5 h-3.5"
              />
              <span className="text-xs font-mono text-foreground">{f.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Time range preset */}
      <div>
        <p className="text-xs font-mono text-muted-foreground mb-2">时间范围</p>
        <div className="flex flex-wrap gap-1.5">
          {TIME_PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => onChange({ ...config, timePreset: p.value === "all" ? undefined : p.value })}
              className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                (p.value === "all" ? !config.timePreset : config.timePreset === p.value)
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter builder */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-mono text-muted-foreground">Filters</p>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-xs gap-1 font-mono"
            onClick={addFilter}
          >
            <Plus className="w-3 h-3" /> Add filter
          </Button>
        </div>
        {config.filters.length === 0 && (
          <p className="text-[11px] text-muted-foreground/60 font-mono">No filters applied.</p>
        )}
        <div className="space-y-2">
          {config.filters.map((f) => (
            <div key={f.id} className="flex items-center gap-2">
              <Select
                value={f.field}
                onValueChange={(v) => v && updateFilter(f.id, { field: v })}
              >
                <SelectTrigger className="h-7 text-xs font-mono w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {viewDef.fields.map((fd) => (
                    <SelectItem key={fd.key} value={fd.key} className="text-xs font-mono">
                      {fd.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={f.operator}
                onValueChange={(v) => v && updateFilter(f.id, { operator: v as FilterOperator })}
              >
                <SelectTrigger className="h-7 text-xs font-mono w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPERATORS.map((op) => (
                    <SelectItem key={op.value} value={op.value} className="text-xs font-mono">
                      {op.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={f.value}
                onChange={(e) => updateFilter(f.id, { value: e.target.value })}
                placeholder="value"
                className="h-7 text-xs font-mono w-36"
              />
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                onClick={() => removeFilter(f.id)}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
