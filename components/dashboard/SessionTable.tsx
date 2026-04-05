"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { SessionRow } from "@/lib/types";

function fmtM(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(Math.round(n));
}

export function SessionTable({ data }: { data: SessionRow[] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            {["#", "会话", "模型", "消息数", "Token 数", "费用", "最近活跃"].map((h) => (
              <TableHead
                key={h}
                className="text-xs font-mono text-muted-foreground uppercase tracking-wider py-2"
              >
                {h}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((s, i) => (
            <TableRow
              key={s.sessionId}
              className="border-border hover:bg-secondary/50 transition-colors"
            >
              <TableCell className="text-muted-foreground font-mono text-xs w-8">
                {i + 1}
              </TableCell>
              <TableCell className="max-w-[200px]">
                <p className="text-xs truncate text-foreground">{s.title}</p>
                <p className="text-[10px] text-muted-foreground font-mono truncate">
                  {s.sessionId.slice(0, 8)}…
                </p>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className="text-[10px] font-mono truncate max-w-[120px]"
                >
                  {s.model}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-xs text-right tabular-nums">
                {s.messageCount}
              </TableCell>
              <TableCell className="font-mono text-xs text-right tabular-nums text-blue-400">
                {fmtM(s.totalTokens)}
              </TableCell>
              <TableCell className="font-mono text-xs text-right tabular-nums text-emerald-400">
                ${Number(s.cost).toFixed(4)}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {s.lastActive}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
