// Server-only: contains DB access. Do NOT import in client components.
import type { ViewName, FilterRow, QueryConfig, QueryResult } from "./types";
import { getDb } from "./db";
import { VIEWS } from "./view-defs";
export { VIEWS };

const AGGREGATE_VIEWS: ViewName[] = ["daily_summary", "provider_summary", "model_summary", "session_summary"];

// Whitelist: preset key → SQLite datetime expression for lower-bound comparison.
// Both sides use 'localtime' modifier so comparisons are in Beijing time (UTC+8).
const TIME_PRESET_SQL: Record<string, string> = {
  "1h":    "datetime('now', 'localtime', '-1 hours')",
  "6h":    "datetime('now', 'localtime', '-6 hours')",
  "24h":   "datetime('now', 'localtime', '-1 days')",
  "3d":    "datetime('now', 'localtime', '-3 days')",
  "7d":    "datetime('now', 'localtime', '-7 days')",
  "14d":   "datetime('now', 'localtime', '-14 days')",
  "30d":   "datetime('now', 'localtime', '-30 days')",
  "90d":   "datetime('now', 'localtime', '-90 days')",
  "today": "datetime(date('now', 'localtime'))",
  "month": "datetime(date('now', 'localtime', 'start of month'))",
};

function getGroupByKey(view: ViewName): string {
  const keys: Record<string, string> = {
    daily_summary: "date(json_extract(m.data, '$.time.created') / 1000, 'unixepoch', 'localtime')",
    provider_summary: "COALESCE(json_extract(m.data, '$.providerID'), 'unknown')",
    model_summary: "COALESCE(json_extract(m.data, '$.modelID'), 'unknown')",
    session_summary: "m.session_id",
  };
  return keys[view] || "";
}

function buildFilterClause(
  filters: FilterRow[],
  fields: { key: string; sqlExpr: string }[]
): { sql: string; params: unknown[] } {
  if (!filters.length) return { sql: "", params: [] };
  const parts: string[] = [];
  const params: unknown[] = [];

  for (const f of filters) {
    const fieldDef = fields.find((fd) => fd.key === f.field);
    if (!fieldDef || !f.value) continue;
    const expr = fieldDef.sqlExpr;
    switch (f.operator) {
      case "=": parts.push(`(${expr}) = ?`); params.push(f.value); break;
      case "!=": parts.push(`(${expr}) != ?`); params.push(f.value); break;
      case ">": parts.push(`(${expr}) > ?`); params.push(f.value); break;
      case ">=": parts.push(`(${expr}) >= ?`); params.push(f.value); break;
      case "<": parts.push(`(${expr}) < ?`); params.push(f.value); break;
      case "<=": parts.push(`(${expr}) <= ?`); params.push(f.value); break;
      case "contains": parts.push(`(${expr}) LIKE ?`); params.push(`%${f.value}%`); break;
      case "not_contains": parts.push(`(${expr}) NOT LIKE ?`); params.push(`%${f.value}%`); break;
    }
  }

  return { sql: parts.length ? `AND ${parts.join(" AND ")}` : "", params };
}

export function runExploreQuery(config: QueryConfig): QueryResult {
  const db = getDb();
  const viewDef = VIEWS[config.view];
  const selectedFields = config.fields.length
    ? viewDef.fields.filter((f) => config.fields.includes(f.key))
    : viewDef.fields;

  if (!selectedFields.length) {
    return { columns: [], rows: [], total: 0, executedSql: "" };
  }

  const selectClause = selectedFields
    .map((f) => `(${f.sqlExpr}) AS "${f.key}"`)
    .join(",\n  ");

  const { sql: filterSql, params: filterParams } = buildFilterClause(
    config.filters,
    viewDef.fields
  );

  const timeExpr = config.timePreset ? TIME_PRESET_SQL[config.timePreset] : undefined;
  const timeSql = timeExpr
    ? `AND datetime(json_extract(m.data, '$.time.created') / 1000, 'unixepoch', 'localtime') >= ${timeExpr}`
    : "";

  const isAggregate = AGGREGATE_VIEWS.includes(config.view);
  const groupBy = isAggregate ? `GROUP BY ${getGroupByKey(config.view)}` : "";

  const sortFieldDef = viewDef.fields.find((f) => f.key === config.sortField) || selectedFields[0];
  const orderBy = sortFieldDef
    ? `ORDER BY (${sortFieldDef.sqlExpr}) ${config.sortDir}`
    : "";

  const baseWhere = `WHERE json_extract(m.data, '$.role') = 'assistant'
    AND json_extract(m.data, '$.tokens.total') IS NOT NULL
    ${filterSql}
    ${timeSql}`;

  const sql = `
SELECT
  ${selectClause}
FROM message m
LEFT JOIN session s ON s.id = m.session_id
${baseWhere}
${groupBy}
${orderBy}
LIMIT ${Math.min(config.limit || 100, 1000)}`.trim();

  const rows = db.prepare(sql).all(...filterParams) as Record<string, unknown>[];
  const columns = selectedFields.map((f) => f.key);

  return { columns, rows, total: rows.length, executedSql: sql };
}
