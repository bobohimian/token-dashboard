import { getDb } from "./db";
import type {
  KpiData,
  DailyPoint,
  ProviderPoint,
  ModelPoint,
  CachePoint,
  SessionRow,
  HeatmapCell,
} from "./types";

export function getKpi(days = 0): KpiData {
  const db = getDb();

  const periodFilter =
    days > 0
      ? `AND datetime(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') >= datetime('now', 'localtime', '-${days} days')`
      : "";

  const row = db
    .prepare(
      `SELECT
        COUNT(*) AS totalMessages,
        SUM(CAST(json_extract(data, '$.tokens.total') AS REAL)) AS totalTokens,
        SUM(CAST(json_extract(data, '$.cost') AS REAL)) AS totalCost
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
        ${periodFilter}`
    )
    .get() as { totalMessages: number; totalTokens: number; totalCost: number };

  // Session count: distinct sessions in same period
  const sessionRow = db
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS cnt
       FROM message
       WHERE json_extract(data, '$.role') = 'assistant'
         AND json_extract(data, '$.tokens.total') IS NOT NULL
         ${periodFilter}`
    )
    .get() as { cnt: number };

  // Today vs yesterday always uses calendar day regardless of period filter
  const dailyRow = db
    .prepare(
      `SELECT
        SUM(CASE WHEN date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') = date('now', 'localtime') THEN CAST(json_extract(data, '$.tokens.total') AS REAL) ELSE 0 END) AS todayTokens,
        SUM(CASE WHEN date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') = date('now', 'localtime', '-1 day') THEN CAST(json_extract(data, '$.tokens.total') AS REAL) ELSE 0 END) AS yesterdayTokens
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL`
    )
    .get() as { todayTokens: number; yesterdayTokens: number };

  return {
    totalTokens: Math.round(row.totalTokens || 0),
    totalCost: row.totalCost || 0,
    avgCostPerMessage: row.totalMessages > 0 ? (row.totalCost || 0) / row.totalMessages : 0,
    totalSessions: sessionRow.cnt,
    totalMessages: row.totalMessages,
    todayTokens: Math.round(dailyRow.todayTokens || 0),
    yesterdayTokens: Math.round(dailyRow.yesterdayTokens || 0),
  };
}

export function getHourlyHeatmap(days = 30): HeatmapCell[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') AS date,
        CAST(strftime('%H', datetime(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime')) AS INTEGER) AS hour,
        SUM(CAST(json_extract(data, '$.tokens.total') AS REAL)) AS tokens,
        SUM(CAST(json_extract(data, '$.cost') AS REAL)) AS cost
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
        AND date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') >= date('now', 'localtime', '-' || ? || ' days')
      GROUP BY date, hour
      ORDER BY date ASC, hour ASC`
    )
    .all(days) as HeatmapCell[];
  return rows;
}

export function getDailyTrend(days = 90): DailyPoint[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') AS date,
        SUM(CAST(json_extract(data, '$.tokens.input') AS REAL)) AS inputTokens,
        SUM(CAST(json_extract(data, '$.tokens.output') AS REAL)) AS outputTokens,
        SUM(COALESCE(CAST(json_extract(data, '$.tokens.cache.read') AS REAL), 0)) AS cacheRead,
        SUM(COALESCE(CAST(json_extract(data, '$.tokens.cache.write') AS REAL), 0)) AS cacheWrite,
        SUM(CAST(json_extract(data, '$.tokens.total') AS REAL)) AS totalTokens,
        SUM(CAST(json_extract(data, '$.cost') AS REAL)) AS cost
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
        AND date >= date('now', 'localtime', '-' || ? || ' days')
      GROUP BY date
      ORDER BY date ASC`
    )
    .all(days) as DailyPoint[];
  return rows;
}

export function getProviderBreakdown(): ProviderPoint[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        COALESCE(json_extract(data, '$.providerID'), 'unknown') AS provider,
        SUM(CAST(json_extract(data, '$.tokens.total') AS REAL)) AS totalTokens,
        SUM(CAST(json_extract(data, '$.cost') AS REAL)) AS cost,
        COUNT(*) AS messageCount
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
      GROUP BY provider
      ORDER BY totalTokens DESC`
    )
    .all() as ProviderPoint[];
  return rows;
}

export function getModelBreakdown(topN = 15): ModelPoint[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        COALESCE(json_extract(data, '$.modelID'), 'unknown') AS model,
        COALESCE(json_extract(data, '$.providerID'), 'unknown') AS provider,
        SUM(CAST(json_extract(data, '$.tokens.total') AS REAL)) AS totalTokens,
        SUM(CAST(json_extract(data, '$.cost') AS REAL)) AS cost,
        COUNT(*) AS messageCount
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
      GROUP BY model
      ORDER BY totalTokens DESC
      LIMIT ?`
    )
    .all(topN) as ModelPoint[];
  return rows;
}

export function getCacheHitRate(days = 30): CachePoint[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        date(json_extract(data, '$.time.created') / 1000, 'unixepoch', 'localtime') AS date,
        SUM(CAST(json_extract(data, '$.tokens.cache.read') AS REAL)) AS cacheRead,
        SUM(CAST(json_extract(data, '$.tokens.cache.write') AS REAL)) AS cacheWrite,
        SUM(CAST(json_extract(data, '$.tokens.input') AS REAL)) AS inputTokens
      FROM message
      WHERE json_extract(data, '$.role') = 'assistant'
        AND json_extract(data, '$.tokens.total') IS NOT NULL
        AND date >= date('now', 'localtime', '-' || ? || ' days')
      GROUP BY date
      ORDER BY date ASC`
    )
    .all(days) as Omit<CachePoint, "hitRate">[];

  return rows.map((r) => ({
    ...r,
    cacheRead: r.cacheRead || 0,
    cacheWrite: r.cacheWrite || 0,
    inputTokens: r.inputTokens || 0,
    hitRate:
      (r.cacheRead || 0) + (r.inputTokens || 0) > 0
        ? Math.round(((r.cacheRead || 0) / ((r.cacheRead || 0) + (r.inputTokens || 0))) * 100 * 10) / 10
        : 0,
  }));
}

export function getTopSessions(limit = 20): SessionRow[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        m.session_id AS sessionId,
        COALESCE(s.title, m.session_id) AS title,
        COUNT(*) AS messageCount,
        SUM(CAST(json_extract(m.data, '$.tokens.total') AS REAL)) AS totalTokens,
        SUM(CAST(json_extract(m.data, '$.cost') AS REAL)) AS cost,
        date(MAX(json_extract(m.data, '$.time.created')) / 1000, 'unixepoch', 'localtime') AS lastActive,
        MAX(COALESCE(json_extract(m.data, '$.modelID'), 'unknown')) AS model
      FROM message m
      LEFT JOIN session s ON s.id = m.session_id
      WHERE json_extract(m.data, '$.role') = 'assistant'
        AND json_extract(m.data, '$.tokens.total') IS NOT NULL
      GROUP BY m.session_id
      ORDER BY totalTokens DESC
      LIMIT ?`
    )
    .all(limit) as SessionRow[];
  return rows;
}
