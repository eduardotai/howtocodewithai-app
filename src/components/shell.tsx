import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

/** Swaps a label for `done` for a moment (the "Copied!" / "Subscribed ✓" feedback in the design). */
export function useFlash(ms = 1600) {
  const [flashed, setFlashed] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [
    flashed,
    (value: string) => {
      setFlashed(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setFlashed(null), ms);
    },
  ] as const;
}

export function copyText(text: string) {
  navigator.clipboard?.writeText(text).catch(() => {});
}

export function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-light-primary shrink-0">
      <rect x="2" y="2" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 9L11 12L8 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 15H16" stroke="#A23E18" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export type ReadingMode = "claro" | "sepia" | "escuro";

export const READING_MODES: { key: ReadingMode; label: string; icon: string }[] = [
  { key: "claro", label: "Light", icon: "light_mode" },
  { key: "sepia", label: "Sepia", icon: "auto_stories" },
  { key: "escuro", label: "Dark", icon: "dark_mode" },
];

// Same key the pre-paint script in __root.tsx reads.
export const READING_MODE_KEY = "reading-mode";

function subscribeMode(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** The reading mode lives on <html data-theme>, so every control on the page stays in sync. */
export function useReadingMode() {
  const mode = useSyncExternalStore(
    subscribeMode,
    () => (document.documentElement.dataset.theme as ReadingMode | undefined) ?? "claro",
    () => "claro" as ReadingMode,
  );
  const setMode = (next: ReadingMode) => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(READING_MODE_KEY, next);
    } catch {}
  };
  return [mode, setMode] as const;
}

/** EN ⇄ PT-BR toggle; the label shows both so it reads as a switch, not a link. */
export function LanguageButton() {
  const { lang, setLang } = useLang();
  const pt = lang === "pt";
  return (
    <button
      type="button"
      onClick={() => setLang(pt ? "en" : "pt")}
      aria-label={pt ? "Idioma: Português (Brasil). Mudar para inglês" : "Language: English (US). Switch to Portuguese"}
      title={pt ? "Mudar para inglês" : "Switch to Portuguese"}
      className="inline-flex items-center h-9 px-gutter-sm gap-1 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-label-sm hover:border-light-primary"
    >
      <span className={pt ? "text-light-on-surface" : "text-light-on-surface-variant opacity-60"}>
        PT<span className="hidden sm:inline">-BR</span>
      </span>
      <span className="text-light-outline-variant" aria-hidden="true">
        /
      </span>
      <span className={pt ? "text-light-on-surface-variant opacity-60" : "text-light-on-surface"}>
        EN<span className="hidden sm:inline">-US</span>
      </span>
    </button>
  );
}

function ReadingModeButton() {
  const { t } = useLang();
  const [mode, setMode] = useReadingMode();
  const index = READING_MODES.findIndex((m) => m.key === mode);
  const current = READING_MODES[index];
  const next = READING_MODES[(index + 1) % READING_MODES.length];
  return (
    <button
      type="button"
      onClick={() => setMode(next.key)}
      aria-label={`${t("Reading mode")}: ${t(current.label)} → ${t(next.label)}`}
      title={`${t("Reading mode")}: ${t(current.label)} → ${t(next.label)}`}
      className="inline-flex items-center justify-center size-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-on-surface"
    >
      <Icon key={current.key} name={current.icon} className="text-title-lg anim-dialog" />
    </button>
  );
}

/** Labeled segmented control for long reads (the header has the compact cycling button). */
export function ReadingModeSwitch() {
  const { t } = useLang();
  const [mode, setMode] = useReadingMode();
  return (
    <div className="flex flex-col gap-gutter-sm">
      <span className="font-mono text-label-sm text-light-on-surface-variant">{t("READING MODE")}</span>
      <div role="radiogroup" aria-label={t("Reading mode")} className="grid grid-cols-3 gap-1 p-1 rounded bg-light-surface-container border border-light-outline-variant">
        {READING_MODES.map((m) => (
          <button
            key={m.key}
            type="button"
            role="radio"
            aria-checked={mode === m.key}
            onClick={() => setMode(m.key)}
            className={`inline-flex flex-col items-center gap-0.5 py-gutter-xs rounded-sm font-label text-label-sm ${
              mode === m.key
                ? "bg-light-surface-container-lowest text-light-on-surface shadow-[var(--shadow-card-hover)]"
                : "text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-high"
            }`}
          >
            <Icon name={m.icon} className="text-title-md" />
            {t(m.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

export type NavKey = "sinteses" | "fontes" | "skills" | "jardim";

const NAV: { key: NavKey; label: string; to: LinkProps["to"] }[] = [
  { key: "sinteses", label: "Summaries", to: "/" },
  { key: "fontes", label: "Sources", to: "/fontes" },
  { key: "skills", label: "Prompts", to: "/skills" },
  { key: "jardim", label: "Notes", to: "/jardim" },
];

export type CmdLink = {
  label: string;
  meta: string;
  accent?: boolean;
  to?: LinkProps["to"];
  params?: Record<string, string>;
  hash?: string;
};

export type CmdConfig = { placeholder: string; heading: string; links: CmdLink[] };

const cmdLinkClass =
  "cmd-link flex items-center justify-between px-gutter-sm py-gutter-xs rounded hover:bg-light-surface-container-low text-light-on-surface font-body text-body-md";

function CommandModal({ config, open, onClose }: { config: CmdConfig; open: boolean; onClose: () => void }) {
  const { t } = useLang();
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const links = config.links.filter((link) => t(link.label).toLowerCase().includes(needle));

  if (!open) return null;
  return (
    <div
      className="anim-scrim fixed inset-0 z-50 bg-light-scrim/40 backdrop-blur-[2px] flex items-start justify-center pt-24 px-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cmd-title"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="anim-dialog w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-[0_24px_64px_-16px_rgb(0_0_0/0.35)]">
        <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm border-b border-light-outline-variant">
          <Icon name="search" className="text-title-md text-light-on-surface-variant" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t(config.placeholder)}
            className="w-full bg-transparent border-0 focus:ring-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Close search")}
            className="font-mono text-label-sm px-gutter-xs py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant"
          >
            ESC
          </button>
        </div>
        <div id="cmd-title" className="p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-light-on-surface-variant">{t(config.heading)}</span>
          {links.map((link) => {
            const content = (
              <>
                <span>{t(link.label)}</span>
                <span className={`font-mono text-label-sm ${link.accent ? "text-light-secondary" : "text-light-on-surface-variant"}`}>
                  {t(link.meta)}
                </span>
              </>
            );
            return link.to ? (
              <Link key={link.label} to={link.to} params={link.params} hash={link.hash} onClick={onClose} className={cmdLinkClass}>
                {content}
              </Link>
            ) : (
              <a key={link.label} href={`#${link.hash}`} onClick={onClose} className={cmdLinkClass}>
                {content}
              </a>
            );
          })}
          {links.length === 0 ? (
            <p className="px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface-variant">{t("Nothing found.")}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function SiteHeader({ active, onSearch }: { active?: NavKey; onSearch: () => void }) {
  const { t } = useLang();
  return (
    <header className="sticky top-0 z-30 bg-light-surface/85 backdrop-blur-md backdrop-saturate-150 border-b border-light-outline-variant">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-xl">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-sm group focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-sm"
          >
            <Logo />
            <span className="hidden min-[480px]:inline font-headline text-title-lg text-light-on-surface tracking-tight">howtocodewithai.app</span>
          </Link>

          <nav aria-label={t("Main navigation")} className="hidden md:flex items-center gap-gutter-lg">
            {NAV.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                className={`relative py-1 font-label text-label-lg after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-current after:origin-left after:transition-transform after:duration-300 after:ease-surface-enter ${
                  item.key === active
                    ? "text-light-on-surface hover:text-light-secondary after:scale-x-100"
                    : "text-light-on-surface-variant hover:text-light-on-surface after:scale-x-0 hover:after:scale-x-100"
                }`}
              >
                {t(item.label)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <LanguageButton />
          <ReadingModeButton />
          <button
            type="button"
            onClick={onSearch}
            className="hidden sm:inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs bg-light-surface-container-lowest text-light-on-surface-variant rounded border border-light-outline-variant hover:border-light-primary hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            <Icon name="search" className="text-title-md" />
            <span className="font-label text-label-lg">{t("Search")}</span>
            <kbd className="font-mono text-label-sm px-gutter-xs py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant">
              ⌘K
            </kbd>
          </button>

          <Link
            to="/"
            hash="guias"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change shrink-0"
          >
            <span className="font-label text-label-lg">{t("Read summaries")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function NewsletterForm() {
  const { t, lang } = useLang();
  const [done, flash] = useFlash(2400);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "");
    const website = String(data.get("website") ?? "");
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, lang, website }),
      });
      const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (body?.ok) {
        flash(t("Subscribed ✓"));
        form.reset();
        return;
      }
      setError(t(body?.error === "invalid" ? "Enter a valid email." : "Couldn't subscribe. Try again in a moment."));
    } catch {
      setError(t("Couldn't subscribe. Try again in a moment."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm w-full md:w-auto" aria-busy={busy || undefined}>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <label htmlFor="newsletter-email" className="sr-only">
          {t("Your best email")}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={busy}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "newsletter-error" : undefined}
          placeholder={t("you@email.com")}
          className="flex-1 md:w-64 px-gutter-md py-gutter-sm bg-light-surface-container-lowest text-light-on-surface placeholder:text-light-on-surface-variant rounded border border-light-outline-variant focus:border-light-primary focus:ring-0 font-body text-body-md disabled:opacity-60"
        />
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="newsletter-website">Company</label>
          <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-60"
        >
          <span className="font-label text-label-lg">{done ?? (busy ? t("Subscribing…") : t("Subscribe"))}</span>
        </button>
      </div>
      {error ? (
        <p id="newsletter-error" role="alert" className="font-mono text-label-sm text-light-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function SiteFooter({ bordered, tagline }: { bordered?: boolean; tagline: string }) {
  const { t } = useLang();

  return (
    <footer className={`bg-light-surface ${bordered ? "border-t border-light-outline-variant" : ""}`}>
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-lg text-light-on-surface">howtocodewithai.app</span>
          <p className="font-body text-body-md text-light-on-surface-variant">{t(tagline)}</p>
        </div>
        <NewsletterForm />
      </div>
    </footer>
  );
}

const DEFAULT_CMD: CmdConfig = {
  placeholder: "Search summaries, prompts, or notes...",
  heading: "QUICK LINKS",
  links: [
    { label: "Home", meta: "Start", to: "/" },
    { label: "How to really code with AI", meta: "Core guide", accent: true, to: "/entries/$slug", params: { slug: "matt-pocock-networkchuck" } },
    { label: "Prompts & Skills", meta: "6 prompts", to: "/skills" },
  ],
};

export function Shell({
  children,
  active,
  cmd = DEFAULT_CMD,
  footerBordered,
  tagline = "Practical notes on coding with AI, twice a week — without the hype.",
}: {
  children: ReactNode;
  active?: NavKey;
  cmd?: CmdConfig;
  footerBordered?: boolean;
  tagline?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <div className="min-h-screen flex flex-col">
        <SiteHeader active={active} onSearch={() => setOpen(true)} />
        <main className="flex-1">{children}</main>
        <SiteFooter bordered={footerBordered} tagline={tagline} />
      </div>
      <CommandModal config={cmd} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
