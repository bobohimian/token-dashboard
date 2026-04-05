"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Search, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "数据总览", icon: BarChart3 },
  { href: "/explore", label: "数据探索", icon: Search },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <aside className="w-52 flex-none flex flex-col border-r border-border bg-sidebar">
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-border">
          <Activity className="w-5 h-5 text-primary" />
          <span className="font-mono font-semibold text-sm tracking-tight text-foreground">
            OpenCode
          </span>
          <span className="text-xs text-muted-foreground font-mono">分析</span>
        </div>
        <nav className="flex-1 p-2 space-y-0.5">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                pathname === href
                  ? "bg-primary/15 text-primary font-medium"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <p className="text-[11px] text-muted-foreground font-mono">
            opencode.db — 只读
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
