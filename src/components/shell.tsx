import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            AI Coding Hub
          </Link>
          <nav className="flex items-center gap-6 text-sm text-muted">
            <Link to="/" className="hover:text-ink" activeOptions={{ exact: true }} activeProps={{ className: "text-ink" }}>
              Entradas
            </Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
