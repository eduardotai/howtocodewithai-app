import { AUDIENCE_LABEL, STAGE_EN, TOPICS, type Audience, type Entry } from "./taxonomy.ts";

export function whoLabel(entry: Entry): string {
  if (entry.who) return entry.who;
  const audience = entry.audience ?? ["iniciante", "avancado", "times"];
  if (audience.length >= 3) return "All levels";
  if (audience.length === 1) return AUDIENCE_LABEL[audience[0]!];
  return audience.map((item) => AUDIENCE_LABEL[item]).join(" & ");
}

export function themeLabel(entry: Entry): string {
  return TOPICS[entry.topic ?? "contexto"];
}

export function readingLabel(entry: Entry): string {
  if (entry.readingLabel) return entry.readingLabel;
  return STAGE_EN[entry.stage ?? "Semente"];
}

export function listTitle(entry: Entry): string {
  return entry.shortTitle || entry.title;
}

export function gardenTopic(entry: Entry): string {
  return entry.gardenTopic || entry.source;
}

export function listExcerpt(entry: Entry): string {
  return entry.listExcerpt || entry.excerpt;
}

export function matchesFilters(entry: Entry, topic: string, audience: string): boolean {
  const entryTopic = entry.topic ?? "contexto";
  const entryAudience = entry.audience ?? ["iniciante", "avancado", "times"];
  return (topic === "todos" || entryTopic === topic) && (audience === "todos" || entryAudience.includes(audience as Audience));
}
