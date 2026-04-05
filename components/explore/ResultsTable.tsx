"use client";

import type { QueryResult } from "@/lib/types";

function formatCell(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "number") {
    if (Number.isInteger(v)) return v.toLocaleString();
    return v.toFixed(6);
  }
  return String(v);
}

export function ResultsTable({ result }: { result: QueryResult }) {
  if (!result.rows.length) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground font-mono">
        No results.
      </div>
    );
  }

  return (
    // Raw div — no shadcn Table wrapper, so sticky thead works correctly
    <div className="overflow-auto max-h-[60vh]">
      <table className="w-full text-sm border-collapse">
        <thead className="sticky top-0 z-10 bg-card">
          <tr className="border-b border-border">
            {result.columns.map((c) => (
              <th
                key={c}
                className="text-left text-[10px] font-mono font-semibold text-muted-foreground uppercase tracking-wider px-4 py-2 whitespace-nowrap"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-border/50 hover:bg-secondary/40 transition-colors"
            >
              {result.columns.map((c) => (
                <td
                  key={c}
                  className="text-xs font-mono px-4 py-1.5 whitespace-nowrap max-w-[240px] truncate"
                >
                  {formatCell(row[c])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
