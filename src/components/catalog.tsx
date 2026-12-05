import type { ReactNode } from "react";

// Shared pieces of the Fontes / Skills / Jardim catalog pages (same hero + filter-chip pattern in all three Stitch screens).

export function CatalogHero({ kicker, extra, title, lead, children }: {
  kicker: string;
  extra?: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section className="border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-md">
        {extra ? (
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{kicker}</span>
            <span className="text-light-outline-variant" aria-hidden="true">
              ·
            </span>
            <span className="font-mono text-label-sm text-light-on-surface-variant">{extra}</span>
          </div>
        ) : (
          <span className="font-mono text-label-sm text-light-secondary uppercase tracking-wider">{kicker}</span>
        )}
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance max-w-4xl">{title}</h1>
        <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">{lead}</p>
        {children}
      </div>
    </section>
  );
}

export function FilterChips<K extends string>({ label, value, onChange, options }: {
  label: string;
  value: K;
  onChange: (key: K) => void;
  options: { key: K; label: ReactNode }[];
}) {
  return (
    <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-sm" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={value === option.key}
          onClick={() => onChange(option.key)}
          className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change ${
            value === option.key
              ? "bg-light-primary text-light-on-primary border border-light-primary"
              : "bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary hover:text-light-on-surface"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
