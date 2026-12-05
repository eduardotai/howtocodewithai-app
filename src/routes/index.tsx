import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Shell } from "@/components/shell";
import { TAGS, entries, type Tag } from "@/lib/entries";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<Tag | "Todos">("Todos");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesTag = tag === "Todos" || entry.tags.includes(tag);
      if (!matchesTag) return false;
      if (!needle) return true;
      const haystack = [entry.title, entry.source, entry.excerpt, ...entry.tags]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [query, tag]);

  return (
    <Shell>
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-xl">
          <label className="relative block">
            <span className="sr-only">Buscar</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar práticas, fluxos, fontes"
              className="w-full rounded-xl border border-line bg-surface py-3 pr-4 pl-11 text-base text-ink outline-none placeholder:text-muted focus:border-sage"
            />
          </label>
        </div>

        <div className="mt-10 text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Práticas de coding com IA
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-muted">
            Resumos claros, num papel que não cansa o olho.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <FilterChip active={tag === "Todos"} onClick={() => setTag("Todos")}>
            Todos
          </FilterChip>
          {TAGS.map((item) => (
            <FilterChip key={item} active={tag === item} onClick={() => setTag(item)}>
              {item}
            </FilterChip>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="mt-12 text-center text-muted">Nada com esse filtro. Tente outro termo.</p>
        ) : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {visible.map((entry) => (
              <li key={entry.slug}>
                <Link
                  to="/entries/$slug"
                  params={{ slug: entry.slug }}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-sage"
                >
                  <p className="text-sm font-medium text-sage">{entry.source}</p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight">{entry.title}</h2>
                  <p className="mt-2 flex-1 text-muted">{entry.excerpt}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {entry.tags.map((item) => (
                      <span
                        key={item}
                        className="rounded-md bg-sage-soft px-2 py-1 text-xs font-medium text-sage"
                      >
                        {item}
                      </span>
                    ))}
                    {entry.status === "soon" ? (
                      <span className="ml-auto text-xs text-muted">Em breve</span>
                    ) : (
                      <span className="ml-auto text-xs text-muted">{entry.readMinutes} min</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </Shell>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full bg-sage px-4 py-2 text-sm font-medium text-surface"
          : "rounded-full border border-line bg-surface px-4 py-2 text-sm text-muted hover:text-ink"
      }
    >
      {children}
    </button>
  );
}
