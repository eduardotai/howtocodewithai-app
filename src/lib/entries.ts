export type Stage = "Semente" | "Em Cultivo" | "Perene";

export type Entry = {
  slug: string;
  source: string;
  title: string;
  excerpt: string;
  status: "ready" | "soon";
  kicker?: string;
  stage?: Stage;
  origin?: string;
  facts?: { label: string; value: string }[];
  lead?: string;
  quote?: string;
  steps?: { title: string; body: string; icon: string }[];
  rules?: { label: string; text: string }[];
  dos?: string[];
  donts?: string[];
  findings?: { label: string; text: string }[];
  skills?: string[];
  books?: { title: string; author: string }[];
  /** Free-text points from an approved editorial draft. */
  body?: string;
};

export const entries: Entry[] = [
  {
    slug: "matt-pocock-networkchuck",
    source: "Matt Pocock × NetworkChuck",
    title: "Como codar de verdade com IA",
    excerpt:
      "O fluxo completo: alinhar, especificar, quebrar em tickets, implementar com sub-agentes, revisar por risco e transformar erro em regra.",
    status: "ready",
    kicker: "Síntese de Podcast",
    stage: "Perene",
    origin: "Podcast · Matt Pocock × NetworkChuck",
    facts: [{ label: "SMART ZONE", value: "≤ 150k tokens" }],
    lead: "A IA é excelente no tático — resolver o problema de hoje — e péssima no estratégico, que é manter o código saudável no longo prazo. O trabalho humano agora é a camada estratégica.",
    quote:
      "A IA é muito boa em programação tática e terrível em programação estratégica. A parte estratégica agora é o seu trabalho.",
    rules: [
      { label: "Feature pequena:", text: "Grill e implementar." },
      { label: "Feature grande:", text: "Grill, spec, tickets, sub-agentes, review e retro." },
    ],
    steps: [
      {
        title: "Grill with Docs",
        icon: "forum",
        body: "Alinhamento antes de qualquer linha. O agente lê o repositório, o glossário e os ADRs, e pergunta até existir uma linguagem compartilhada.",
      },
      {
        title: "Spec",
        icon: "description",
        body: "A conversa vira uma especificação — issue ou markdown — com critérios de aceitação e o que fica de fora.",
      },
      {
        title: "Tickets",
        icon: "view_agenda",
        body: "A spec quebra em pedaços que cabem na smart zone, por volta de 150 mil tokens cada.",
      },
      {
        title: "Sub-agentes em worktrees",
        icon: "account_tree",
        body: "Implementação em paralelo, cada agente num worktree isolado, depois fundido num único pull request.",
      },
      {
        title: "Review por merge danger",
        icon: "shield",
        body: "Olhar reversibilidade e raio de impacto, não linha a linha. Conferir se bate com a spec e com os padrões do repositório.",
      },
      {
        title: "Retro",
        icon: "autorenew",
        body: "O erro recorrente vira regra permanente: lint, tipo mais estrito ou teste. O ambiente melhora, não só o prompt.",
      },
    ],
    dos: [
      "Alinhar com o agente antes de escrever código.",
      "Manter glossário e ADRs no repositório.",
      "Especificar mudanças grandes e quebrar em tickets.",
      "Revisar por risco: porta de mão única ou mão dupla, e raio de impacto.",
      "Transformar comentário de review em regra permanente.",
      "Preferir módulos profundos, com interface estreita.",
      "Deploy por CI/CD determinístico, não por agente logado no servidor.",
    ],
    donts: [
      "Não pedir a feature inteira num prompt só.",
      "Não deixar o contexto estourar a smart zone.",
      "Não usar esforço máximo de rotina.",
      "Não revisar tudo linha a linha.",
      "Não tratar falha do agente como “só prompting”.",
      "Não construir módulos rasos e entrelaçados.",
      "Não ignorar a saúde de longo prazo do código.",
    ],
    findings: [
      { label: "150k", text: "Abaixo de cerca de 150 mil tokens o agente decide melhor. Acima disso entra na zona burra." },
      { label: "RITMO", text: "Esforço médio na maior parte do tempo. Esforço alto só para verificar, depurar ou pesquisar." },
      { label: "AMBIENTE", text: "O ambiente — glossário, tipos, testes, lint — vale mais do que trocar de modelo toda semana." },
      { label: "TESTES", text: "Teste bom cobre o módulo profundo pela interface. Mudança interna não quebra o teste." },
      { label: "OSS", text: "Em open source, issue com evidência reproduzível vale mais do que pull request de baixa qualidade." },
    ],
    skills: [
      "grill-with-docs",
      "to-spec",
      "implement-spec",
      "code-review",
      "retro",
      "improve-codebase-architecture",
    ],
    books: [
      { title: "A Philosophy of Software Design", author: "John Ousterhout" },
      { title: "Domain-Driven Design", author: "Eric Evans" },
      { title: "Working Effectively with Legacy Code", author: "Michael Feathers" },
    ],
  },
  {
    slug: "lauren-tan",
    source: "Lauren Tan",
    title: "Sistemas e comunicação",
    excerpt: "Práticas de engenharia e comunicação de design de sistemas. Entrada ainda não resumida.",
    status: "soon",
  },
  {
    slug: "fabio-akita",
    source: "Fabio Akita",
    title: "Engenharia clássica com agentes",
    excerpt: "Engenharia de software clássica aplicada ao uso de agentes. Entrada ainda não resumida.",
    status: "soon",
  },
  {
    slug: "grok-bot-101",
    source: "Grok Bot 101",
    title: "Bots, rotina e memória",
    excerpt: "O curso de vocês: como montar e operar bots com rotina, memória e ferramentas.",
    status: "soon",
  },
  {
    slug: "theo-t3",
    source: "Theo · T3",
    title: "Stack e o dia a dia",
    excerpt: "Ferramentas, stack e opinião prática sobre agentes no dia a dia. Entrada ainda não resumida.",
    status: "soon",
  },
  {
    slug: "lucas-montano",
    source: "Lucas Montano",
    title: "Carreira e estudo",
    excerpt: "Carreira, estudo e engenharia explicados para quem está construindo. Entrada ainda não resumida.",
    status: "soon",
  },
];

export function getEntry(slug: string): Entry | undefined {
  return entries.find((entry) => entry.slug === slug);
}
