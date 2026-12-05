import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/shell";
import { getEntry } from "@/lib/entries";

export const Route = createFileRoute("/entries/$slug")({
  loader: ({ params }) => {
    const entry = getEntry(params.slug);
    if (!entry) throw notFound();
    return entry;
  },
  notFoundComponent: NotFoundEntry,
  component: EntryPage,
});

function EntryPage() {
  const entry = Route.useLoaderData();

  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Todas as entradas
        </Link>

        <p className="mt-8 text-sm font-medium text-sage">{entry.source}</p>
        <h1 className="mt-2 font-serif text-4xl leading-tight font-medium tracking-tight sm:text-5xl">
          {entry.title}
        </h1>

        {entry.status === "soon" ? (
          <p className="mt-6 font-serif text-xl leading-relaxed text-muted">{entry.excerpt}</p>
        ) : (
          <>
            <p className="mt-6 font-serif text-xl leading-relaxed text-ink">{entry.lead}</p>
            {entry.quote ? (
              <blockquote className="mt-8 border-l-4 border-sage bg-surface px-5 py-4 font-serif text-lg leading-relaxed text-ink">
                {entry.quote}
              </blockquote>
            ) : null}

            {entry.steps ? (
              <section className="mt-12">
                <h2 className="text-sm font-semibold tracking-wide text-sage uppercase">O loop</h2>
                <ol className="mt-4 space-y-3">
                  {entry.steps.map((step, index) => (
                    <li
                      key={step.title}
                      className="flex gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage text-sm font-semibold text-surface">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="font-semibold">{step.title}</h3>
                        <p className="mt-1 font-serif text-lg leading-relaxed text-ink">{step.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                {entry.smallNote ? (
                  <p className="mt-4 text-sm text-muted">{entry.smallNote}</p>
                ) : null}
              </section>
            ) : null}

            {entry.dos && entry.donts ? (
              <section className="mt-12 grid gap-4 sm:grid-cols-2">
                <ListCard title="Faça" items={entry.dos} />
                <ListCard title="Não faça" items={entry.donts} />
              </section>
            ) : null}

            {entry.findings ? (
              <section className="mt-12">
                <h2 className="text-sm font-semibold tracking-wide text-sage uppercase">
                  Achados
                </h2>
                <ul className="mt-4 space-y-3 font-serif text-lg leading-relaxed">
                  {entry.findings.map((item) => (
                    <li key={item} className="border-t border-line pt-3">
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {entry.tips?.map((group) => (
              <section key={group.heading} className="mt-10">
                <h2 className="text-sm font-semibold tracking-wide text-sage uppercase">
                  {group.heading}
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-surface px-3 py-1 text-sm"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </article>
    </Shell>
  );
}

function ListCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2 font-serif text-lg leading-relaxed">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function NotFoundEntry() {
  return (
    <Shell>
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold">Entrada não encontrada</h1>
        <Link to="/" className="mt-4 inline-block text-sage">
          Voltar ao hub
        </Link>
      </main>
    </Shell>
  );
}
