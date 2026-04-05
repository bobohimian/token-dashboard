import type { FieldDef, ViewName } from "./types";

// Time presets — value is the key sent to the server (whitelisted there).
export const TIME_PRESETS: { value: string; label: string }[] = [
  { value: "all",    label: "全部时间" },
  { value: "1h",     label: "近 1 小时" },
  { value: "6h",     label: "近 6 小时" },
  { value: "24h",    label: "近 24 小时" },
  { value: "3d",     label: "近 3 天" },
  { value: "7d",     label: "近 7 天" },
  { value: "14d",    label: "近 14 天" },
  { value: "30d",    label: "近 30 天" },
  { value: "90d",    label: "近 90 天" },
  { value: "today",  label: "今天" },
  { value: "month",  label: "本月" },
];

// Pure data — no server imports. Safe to use in client components.
export const VIEWS: Record<ViewName, { label: string; fields: FieldDef[] }> = {
  messages: {
    label: "Messages",
    fields: [
      { key: "session_id", label: "Session ID", sqlExpr: "m.session_id", type: "string" },
      { key: "session_title", label: "Session Title", sqlExpr: "COALESCE(s.title, m.session_id)", type: "string" },
      { key: "role", label: "Role", sqlExpr: "json_extract(m.data, '$.role')", type: "string" },
      { key: "provider", label: "Provider", sqlExpr: "COALESCE(json_extract(m.data, '$.providerID'), 'unknown')", type: "string" },
      { key: "model", label: "Model", sqlExpr: "COALESCE(json_extract(m.data, '$.modelID'), 'unknown')", type: "string" },
      { key: "input_tokens", label: "Input Tokens", sqlExpr: "CAST(json_extract(m.data, '$.tokens.input') AS INTEGER)", type: "number" },
      { key: "output_tokens", label: "Output Tokens", sqlExpr: "CAST(json_extract(m.data, '$.tokens.output') AS INTEGER)", type: "number" },
      { key: "total_tokens", label: "Total Tokens", sqlExpr: "CAST(json_extract(m.data, '$.tokens.total') AS INTEGER)", type: "number" },
      { key: "cache_read", label: "Cache Read", sqlExpr: "CAST(json_extract(m.data, '$.tokens.cache.read') AS INTEGER)", type: "number" },
      { key: "cache_write", label: "Cache Write", sqlExpr: "CAST(json_extract(m.data, '$.tokens.cache.write') AS INTEGER)", type: "number" },
      { key: "cost", label: "Cost ($)", sqlExpr: "ROUND(CAST(json_extract(m.data, '$.cost') AS REAL), 6)", type: "number" },
      { key: "created_at", label: "Created At", sqlExpr: "datetime(json_extract(m.data, '$.time.created') / 1000, 'unixepoch', 'localtime')", type: "date" },
    ],
  },
  daily_summary: {
    label: "Daily Summary",
    fields: [
      { key: "date", label: "Date", sqlExpr: "date(json_extract(m.data, '$.time.created') / 1000, 'unixepoch', 'localtime')", type: "date" },
      { key: "message_count", label: "Messages", sqlExpr: "COUNT(*)", type: "number" },
      { key: "input_tokens", label: "Input Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.input') AS REAL))", type: "number" },
      { key: "output_tokens", label: "Output Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.output') AS REAL))", type: "number" },
      { key: "total_tokens", label: "Total Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.total') AS REAL))", type: "number" },
      { key: "cost", label: "Cost ($)", sqlExpr: "ROUND(SUM(CAST(json_extract(m.data, '$.cost') AS REAL)), 4)", type: "number" },
    ],
  },
  provider_summary: {
    label: "Provider Summary",
    fields: [
      { key: "provider", label: "Provider", sqlExpr: "COALESCE(json_extract(m.data, '$.providerID'), 'unknown')", type: "string" },
      { key: "message_count", label: "Messages", sqlExpr: "COUNT(*)", type: "number" },
      { key: "total_tokens", label: "Total Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.total') AS REAL))", type: "number" },
      { key: "cost", label: "Cost ($)", sqlExpr: "ROUND(SUM(CAST(json_extract(m.data, '$.cost') AS REAL)), 4)", type: "number" },
    ],
  },
  model_summary: {
    label: "Model Summary",
    fields: [
      { key: "model", label: "Model", sqlExpr: "COALESCE(json_extract(m.data, '$.modelID'), 'unknown')", type: "string" },
      { key: "provider", label: "Provider", sqlExpr: "COALESCE(json_extract(m.data, '$.providerID'), 'unknown')", type: "string" },
      { key: "message_count", label: "Messages", sqlExpr: "COUNT(*)", type: "number" },
      { key: "total_tokens", label: "Total Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.total') AS REAL))", type: "number" },
      { key: "cost", label: "Cost ($)", sqlExpr: "ROUND(SUM(CAST(json_extract(m.data, '$.cost') AS REAL)), 4)", type: "number" },
    ],
  },
  session_summary: {
    label: "Session Summary",
    fields: [
      { key: "session_id", label: "Session ID", sqlExpr: "m.session_id", type: "string" },
      { key: "title", label: "Title", sqlExpr: "COALESCE(s.title, m.session_id)", type: "string" },
      { key: "message_count", label: "Messages", sqlExpr: "COUNT(*)", type: "number" },
      { key: "total_tokens", label: "Total Tokens", sqlExpr: "SUM(CAST(json_extract(m.data, '$.tokens.total') AS REAL))", type: "number" },
      { key: "cost", label: "Cost ($)", sqlExpr: "ROUND(SUM(CAST(json_extract(m.data, '$.cost') AS REAL)), 4)", type: "number" },
      { key: "last_active", label: "Last Active", sqlExpr: "date(MAX(json_extract(m.data, '$.time.created')) / 1000, 'unixepoch', 'localtime')", type: "date" },
      { key: "model", label: "Top Model", sqlExpr: "MAX(COALESCE(json_extract(m.data, '$.modelID'), 'unknown'))", type: "string" },
    ],
  },
};
