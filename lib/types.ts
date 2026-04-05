export interface KpiData {
  totalTokens: number;
  totalCost: number;
  avgCostPerMessage: number;
  totalSessions: number;
  totalMessages: number;
  todayTokens: number;
  yesterdayTokens: number;
}

export interface DailyPoint {
  date: string;
  inputTokens: number;
  outputTokens: number;
  cacheRead: number;
  cacheWrite: number;
  totalTokens: number;
  cost: number;
}

export interface ProviderPoint {
  provider: string;
  totalTokens: number;
  cost: number;
  messageCount: number;
}

export interface ModelPoint {
  model: string;
  provider: string;
  totalTokens: number;
  cost: number;
  messageCount: number;
}

export interface CachePoint {
  date: string;
  cacheRead: number;
  cacheWrite: number;
  inputTokens: number;
  hitRate: number;
}

export interface SessionRow {
  sessionId: string;
  title: string;
  messageCount: number;
  totalTokens: number;
  cost: number;
  lastActive: string;
  model: string;
}

export interface HeatmapCell {
  date: string;
  hour: number;
  tokens: number;
  cost: number;
}

// ---- Explore / Query Builder ----

export type ViewName =
  | "messages"
  | "daily_summary"
  | "provider_summary"
  | "model_summary"
  | "session_summary";

export interface FieldDef {
  key: string;
  label: string;
  sqlExpr: string;
  type: "number" | "string" | "date";
}

export type FilterOperator =
  | "="
  | "!="
  | ">"
  | ">="
  | "<"
  | "<="
  | "contains"
  | "not_contains";

export interface FilterRow {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface QueryConfig {
  view: ViewName;
  fields: string[];
  filters: FilterRow[];
  sortField: string;
  sortDir: "ASC" | "DESC";
  limit: number;
  timePreset?: string; // e.g. "1h", "24h", "7d", "today", "month" — handled server-side
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  total: number;
  executedSql: string;
}
