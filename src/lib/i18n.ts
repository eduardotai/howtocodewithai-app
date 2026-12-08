import { useSyncExternalStore } from "react";
import { LANG_KEY } from "./prefs.ts";

export type Lang = "en" | "pt";

export { LANG_KEY };

// English is the source text in the components; this maps it to Portuguese. A missing key falls back to English.
export const BASE_PT: Record<string, string> = {
  // Shell, navigation & shared UI
  "Copied!": "Copiado!",
  "Copied": "Copiado",
  "Subscribed ✓": "Inscrito ✓",
  "Light": "Claro",
  "Sepia": "Sépia",
  "Dark": "Escuro",
  "READING MODE": "MODO DE LEITURA",
  "Reading mode": "Modo de leitura",
  "Summaries": "Resumos",
  "Sources": "Fontes",
  "Prompts": "Prompts",
  "Notes": "Notas",
  "All notes": "Todas as notas",
  "All formats": "Todos os formatos",
  "Close search": "Fechar busca",
  "Nothing found.": "Nada encontrado.",
  "Main navigation": "Navegação principal",
  "Search": "Buscar",
  "Read summaries": "Ler resumos",
  "Your best email": "Seu melhor e-mail",
  "you@email.com": "voce@email.com",
  "Subscribe": "Assinar",
  "Subscribing…": "Assinando…",
  "Enter a valid email.": "Digite um e-mail válido.",
  "Couldn't subscribe. Try again in a moment.": "Não foi possível assinar. Tente de novo em instantes.",
  "Search summaries, prompts, or notes...": "Buscar resumos, prompts ou notas...",
  "QUICK LINKS": "ACESSO RÁPIDO",
  "QUICK ACCESS": "ACESSO RÁPIDO",
  "Home": "Início",
  "Start": "Início",
  "Prompts & Skills": "Prompts e Skills",
  "6 prompts": "6 prompts",
  "Practical notes on coding with AI, twice a week — without the hype.": "Resumos práticos sobre programar com IA, duas vezes por semana — sem hype.",
  "Two practical summaries a week on coding with AI — without the hype.": "Dois resumos práticos por semana sobre programar com IA — sem hype.",

  // Maturity stages
  "Seed": "Semente",
  "Growing": "Em evolução",
  "Core guide": "Guia base",

  // Home page — Hero
  "Coding with AI": "Programar com IA",
  "Twice a week · Dec 2026": "2× por semana · Dez 2026",
  "The best on coding with AI, turned into clear, practical guides.": "O melhor sobre programar com IA, explicado de forma clara e prática.",
  "We summarize the best podcasts, articles, books, and real-world workflows on building software with AI — clear enough if you're just starting out, and practical enough for experienced developers and teams.":
    "Resumimos os melhores podcasts, artigos, livros e fluxos reais de quem constrói software com IA — direto para quem está começando e útil no dia a dia de devs experientes e times.",
  "Read latest summary": "Ler último resumo",
  "Browse sources": "Ver fontes",
  "Podcasts · Articles · Books": "Podcasts · Artigos · Livros",
  "Ready-to-use prompts & skills": "Prompts e skills prontos",
  "Beginners · Intermediate · Advanced": "Iniciantes · Intermediário · Avançado",
  "Editorial botanical illustration blending leaves with clean blocks of code":
    "Ilustração editorial botânica que mistura folhas com blocos de código",
  "Fig. 01 — Notes that grow over time": "Fig. 01 — Notas que evoluem com o tempo",
  "Seed → Core guide": "Semente → Guia base",

  // Home page — Command palette & Filters
  "Search guides, prompts, or notes...": "Buscar guias, prompts ou notas...",
  "Less noise, better code (AGENTS.md)": "Menos texto, mais contexto (AGENTS.md)",
  "Before & After: clearer prompts": "Antes e Depois: prompts mais claros",
  "Examples": "Exemplos",
  "Critical review prompt": "Prompt de revisão crítica",
  "Prompt": "Prompt",
  "Summaries & Guides": "Resumos e Guias",
  "Pick your experience level or a topic to find the right starting point.":
    "Escolha seu nível ou um tema para encontrar por onde começar.",
  "Filter by audience": "Filtrar por nível",
  "Filter by topic": "Filtrar por tema",
  "TOPICS:": "TEMAS:",
  "All levels": "Todos os níveis",
  "Beginners": "Iniciantes",
  "Intermediate & Advanced": "Intermediário e Avançado",
  "Teams": "Times",
  "All topics": "Todos os temas",
  "Context & Planning": "Contexto e Planejamento",
  "Testing & Review": "Testes e Revisão",
  "Agents & Tools": "Agentes e Ferramentas",
  "Recently published": "Recém-publicados",
  "Recently published summaries": "Resumos publicados recentemente",

  // Home page — Featured guide & cards
  "Illustration of a clear step-by-step workflow": "Ilustração de um fluxo claro passo a passo",
  "FEATURED GUIDE · 12 MIN": "GUIA EM DESTAQUE · 12 MIN",
  "Intermediate, Advanced & Teams": "Intermediário, Avançado e Times",
  "Less noise, better code: why huge prompts backfire":
    "Menos texto, mais contexto: por que prompts gigantes atrapalham",
  "Giving the AI fewer files — focused on the rules that matter, how your data is structured, and one clear example — cuts down on made-up code and makes changes much easier to review.":
    "Mostrar menos arquivos para a IA — focando nas regras importantes, no formato dos dados e em um bom exemplo — reduz erros inventados e deixa a revisão muito mais rápida.",
  "Includes an AGENTS.md template and review checklist":
    "Inclui modelo de AGENTS.md e checklist de revisão",
  "Read the full guide": "Ler guia completo",
  "Core guide · 6 min": "Guia base · 6 min",
  "Your first AI workflow without blindly copying code":
    "Seu primeiro fluxo com IA sem copiar código no escuro",
  "Learn how to ask the AI to explain what it wrote, check packages before installing them, and stay in control of your project from day one.":
    "Aprenda a pedir explicações passo a passo, conferir bibliotecas antes de instalar e manter o controle do seu projeto desde o primeiro dia.",
  "Getting Started": "Primeiros Passos",
  "Growing · 8 min": "Em evolução · 8 min",
  "Write the key checks before asking AI for code":
    "Defina os testes importantes antes de pedir o código",
  "Spell out the rules that must never break first, then let the AI write the code inside clear, testable guardrails.":
    "Deixe claras primeiro as regras que não podem falhar e deixe a IA construir a solução dentro de limites fáceis de testar.",
  "Seed · 5 min": "Semente · 5 min",
  "Connecting AI tools (MCP) without leaking passwords or keys":
    "Conectando ferramentas à IA (MCP) sem vazar senhas ou chaves",
  "Practical ways to limit permissions, isolate environments, and track what local AI agents can access.":
    "Boas práticas para limitar permissões, isolar acessos e acompanhar o que agentes de IA locais podem fazer.",
  "No guide matches these filters yet. Select \"All levels\" and \"All topics\" to see everything.":
    "Nenhum guia corresponde a essa combinação ainda. Selecione \"Todos os níveis\" e \"Todos os temas\" para ver tudo.",

  // Home page — Before & After Lab
  "Before & After": "Antes e Depois",
  "Turn vague requests into clear instructions": "Transforme pedidos vagos em instruções claras",
  "See how a few small changes in how you ask the AI lead to cleaner, safer code you can actually trust.":
    "Veja como pequenos ajustes na forma de pedir transformam respostas genéricas em código limpo e fácil de revisar.",
  "Prompt examples": "Exemplos de prompt",
  "Give context first": "Dê contexto antes",
  "Small, focused changes": "Mudanças pequenas",
  "Critical review": "Revisão crítica",
  "COMMON MISTAKE": "ERRO COMUM",
  "Usually needs rewriting": "Gera muito retrabalho",
  "BETTER WAY": "JEITO RECOMENDADO",
  "Copy prompt": "Copiar prompt",
  "\"Build a complete login system in Next.js with sign-in, sign-up, forgot password, and a nice dashboard.\"":
    "\"Cria um sistema completo de login em Next.js com entrar, cadastro, esqueci a senha e um painel bonito.\"",
  "Asks for too much at once — design, security, and backend logic all mixed together. The AI ends up guessing and clashing with your existing project.":
    "Mistura visual, segurança e regra de negócio num pedido só. A IA sai chutando decisões e cria código que não encaixa no seu projeto.",
  "\"Context: Next.js 15 App Router with Drizzle (@/db/schema.ts).\nGoal: Build only the email/password login function.\nRules:\n1. Don't change the existing database schema.\n2. Return { ok: boolean, errorCode?: string }.\n3. Add 2 tests: wrong password and user not found.\"":
    "\"Contexto: Next.js 15 App Router com Drizzle (@/db/schema.ts).\nObjetivo: Criar apenas a função de login com e-mail e senha.\nRegras:\n1. Não alterar a estrutura atual do banco.\n2. Retornar { ok: boolean, errorCode?: string }.\n3. Incluir 2 testes: senha incorreta e usuário não encontrado.\"",
  "Sets clear boundaries, exact output format, and built-in checks — easy to review and safe to merge.":
    "Define exatamente o que mudar, o formato da resposta e como testar — rápido de revisar e seguro para colocar no projeto.",
  "\"Refactor the whole checkout screen to make it cleaner and faster.\"":
    "\"Refatora a tela inteira de checkout para ficar mais limpa e rápida.\"",
  "Touches code that already works in production, quietly breaks edge cases, and creates a giant change that's hard to review.":
    "Mexe em código que já funcionava, pode quebrar casos específicos sem avisar e gera uma mudança gigante e difícil de conferir.",
  "\"File: src/components/CheckoutSummary.tsx.\nTask: Move only the shipping calculation into src/lib/shipping.ts.\nRule: Keep the component inputs unchanged and touch only the lines needed.\"":
    "\"Arquivo: src/components/CheckoutSummary.tsx.\nTarefa: Mover apenas o cálculo de frete para src/lib/shipping.ts.\nRegra: Manter as propriedades do componente iguais e alterar só o mínimo necessário.\"",
  "Small, isolated changes keep your history clean and let you verify one step at a time.":
    "Alterações pequenas mantêm o histórico organizado e deixam você validar um passo de cada vez.",
  "\"Is this code good? Anything I should improve?\"":
    "\"Esse código está bom? Tem algo para melhorar?\"",
  "Usually gets polite praise and minor style tweaks instead of catching real bugs.":
    "Costuma gerar elogios genéricos e palpites de estilo, deixando passar erros que importam de verdade.",
  "\"Review the changes below like a careful senior developer.\nFocus only on real risks:\n1. Timing or state bugs.\n2. Missing input validation.\n3. Anything that might break on mobile.\"":
    "\"Revise as mudanças abaixo como um dev sênior cuidadoso.\nListe apenas problemas reais:\n1. Bugs de estado ou ações acontecendo ao mesmo tempo.\n2. Dados de entrada sem validação.\n3. O que pode quebrar no celular.\"",
  "Directs the AI to hunt for real production bugs instead of nitpicking formatting.":
    "Direciona a IA para procurar problemas reais em produção, em vez de só comentar formatação.",

  // Entries & Entry page
  "How to really code with AI": "Como programar de verdade com IA",
  "A practical 6-step workflow: align first, write a short plan, break into small tasks, build in parallel, review by risk, and turn mistakes into permanent rules.":
    "Um fluxo prático em 6 etapas: alinhar antes de começar, escrever um plano curto, quebrar em tarefas pequenas, construir em paralelo, revisar por risco e transformar erros em regras.",
  "Podcast Summary": "Resumo de Podcast",
  "SWEET SPOT": "LIMITE IDEAL",
  "≤ 150k tokens": "≤ 150 mil tokens",
  "AI is great at solving today's task quickly, but bad at keeping a codebase healthy over months. Your main job as a developer is now the big-picture strategy.":
    "A IA é ótima para resolver a tarefa de hoje rápido, mas ruim em manter o código saudável ao longo dos meses. O trabalho humano agora é cuidar da visão de longo prazo.",
  "AI is very good at quick tactical coding and terrible at long-term strategy. The strategy part is now your job.":
    "A IA é muito boa no trabalho tático do dia a dia e péssima na estratégia de longo prazo. A parte estratégica agora é o seu trabalho.",
  "Small change:": "Mudança pequena:",
  "Align first, then build.": "Alinhar primeiro e já implementar.",
  "Big feature:": "Mudança grande:",
  "Follow all 6 steps — align, plan, split, build, review, and improve the setup.":
    "Seguir as 6 etapas — alinhar, planejar, dividir, construir, revisar e melhorar o ambiente.",
  "Align before coding": "Alinhar antes de começar",
  "Before writing any code, have the AI read your project docs and decision notes, then ask you questions until you both agree on what to build.":
    "Antes de escrever qualquer linha, peça para a IA ler os documentos e decisões do projeto e fazer perguntas até vocês estarem na mesma página.",
  "Write a short plan (spec)": "Escrever um plano curto (spec)",
  "Turn that conversation into a simple document — an issue or Markdown file — listing what 'done' looks like and what stays out of scope.":
    "Transforme a conversa em um documento simples — uma issue ou arquivo Markdown — dizendo o que define a tarefa pronta e o que fica de fora.",
  "Break into small tasks": "Quebrar em tarefas pequenas",
  "Split the plan into bite-sized tasks so each chat stays focused and under ~150k tokens, where AI makes its best decisions.":
    "Divida o plano em tarefas menores para que cada conversa fique focada e abaixo de ~150 mil tokens, onde a IA toma decisões melhores.",
  "Build in isolated copies": "Construir em cópias isoladas",
  "Run tasks in parallel using separate copies of the repo (git worktrees) so agents don't step on each other, then combine everything into one pull request.":
    "Execute tarefas em paralelo usando cópias isoladas do projeto (git worktrees) para um agente não atrapalhar o outro, e depois junte tudo em um único pull request.",
  "Review by risk": "Revisar pelo nível de risco",
  "Skip checking every trivial line. Focus on changes that are hard to undo (like databases or public APIs), how much of the app they affect, and whether they match the plan.":
    "Em vez de conferir linha por linha sem critério, foque no que é difícil de reverter (como banco de dados ou APIs públicas), em quantas partes do app podem ser afetadas e se o resultado segue o plano.",
  "Turn mistakes into rules": "Transformar erros em regras",
  "When the AI repeats a mistake, add a permanent safeguard — a linter rule, a stricter type, or a test. Fix the environment, not just the prompt.":
    "Quando a IA repetir um erro, crie uma proteção permanente — uma regra de lint, um tipo mais claro ou um teste. Assim o projeto melhora, não só o prompt da vez.",
  "Talk through the goal with the AI before generating code.":
    "Alinhe o objetivo com a IA antes de gerar código.",
  "Keep a short glossary and key project decisions written down in the repo.":
    "Mantenha um glossário curto e as principais decisões do projeto salvas no repositório.",
  "Plan big changes first and break them into small tasks.":
    "Planeje mudanças grandes antes e quebre em tarefas pequenas.",
  "Focus your review on high-risk or hard-to-reverse changes.":
    "Concentre a revisão no que tem maior risco ou é difícil de desfazer.",
  "Turn repeated review feedback into automated checks or rules.":
    "Transforme comentários repetidos de revisão em testes ou regras automáticas.",
  "Design modules that are simple to use on the outside, even if they handle complex logic inside.":
    "Crie módulos simples de usar por fora, mesmo quando resolvem algo complexo por dentro.",
  "Deploy with automated pipelines (CI/CD), never by letting an AI run commands directly on a live server.":
    "Faça deploy com pipelines automáticos (CI/CD), nunca deixando uma IA mexer direto no servidor de produção.",
  "Don't ask for an entire big feature in a single prompt.":
    "Não peça uma funcionalidade inteira e complexa em um único prompt.",
  "Don't let a chat drag on so long that the AI starts losing track of context.":
    "Não deixe a conversa ficar longa demais a ponto de a IA começar a se perder no contexto.",
  "Don't run the heaviest reasoning mode on every small task.":
    "Não use o modo de raciocínio mais pesado para qualquer tarefa simples.",
  "Don't spend the same review energy on every trivial line of code.":
    "Não gaste a mesma energia revisando cada linha trivial do código.",
  "Don't assume every AI mistake is just a bad prompt — often the project lacks clear rules.":
    "Não ache que toda falha da IA é “só falta de prompt bom” — muitas vezes faltam regras claras no projeto.",
  "Don't split code into lots of tiny, tangled files that depend on each other.":
    "Não quebre o código em dezenas de arquivos rasos e amarrados uns nos outros.",
  "Don't trade away long-term readability just to ship faster today.":
    "Não abra mão da clareza do código no longo prazo só para entregar mais rápido hoje.",
  "Keep chats under roughly 150k tokens. Past that point, AI models get noticeably noisier and make worse decisions.":
    "Mantenha as conversas abaixo de cerca de 150 mil tokens. Passou disso, a IA tende a se confundir e tomar decisões piores.",
  "PACE": "RITMO",
  "Use medium reasoning effort for everyday coding. Save maximum effort for tricky bugs, research, or final checks.":
    "Use esforço médio na maior parte do dia a dia. Reserve o esforço máximo para investigar bugs difíceis, pesquisar ou fazer verificações finais.",
  "SETUP": "AMBIENTE",
  "A well-set-up project — clear docs, types, tests, and linters — matters more than switching to a new AI model every week.":
    "Um projeto bem organizado — com docs claros, tipos, testes e lint — vale muito mais do que trocar de modelo de IA toda semana.",
  "TESTS": "TESTES",
  "Test what a module does from the outside, not its internal details. That way you can improve the internals without breaking your tests.":
    "Teste o que o módulo faz por fora, não os detalhes internos. Assim você pode melhorar o código por dentro sem quebrar os testes.",
  "OSS": "OPEN SOURCE",
  "In open source projects, a clear bug report with steps to reproduce is much more helpful than a rushed, AI-generated pull request.":
    "Em projetos open source, abrir uma issue clara com passos para reproduzir o problema ajuda muito mais do que mandar um pull request genérico gerado por IA.",
  "Clear engineering and system design": "Engenharia clara e design de sistemas",
  "Practical engineering habits and how to explain technical decisions clearly. Summary coming soon.":
    "Boas práticas de engenharia e como comunicar decisões técnicas com clareza. Resumo em breve.",
  "Software fundamentals in the age of AI": "Fundamentos de engenharia com agentes de IA",
  "Why classic software engineering skills matter even more when working with AI agents. Summary coming soon.":
    "Por que os fundamentos clássicos de programação importam ainda mais ao trabalhar com agentes de IA. Resumo em breve.",
  "Building bots with routines and memory": "Criando bots com rotinas e memória",
  "A practical guide to building and running AI bots that remember context and use tools. Summary coming soon.":
    "Um guia prático de como montar e operar bots com rotinas, memória e ferramentas. Resumo em breve.",
  "Tools and real-world AI workflows": "Ferramentas e rotina real com IA",
  "Honest takes on modern dev tools and what actually works with coding agents day to day. Summary coming soon.":
    "Opiniões práticas sobre ferramentas modernas e o que realmente funciona com agentes no dia a dia. Resumo em breve.",
  "Career, learning, and building with AI": "Carreira, aprendizado e prática com IA",
  "Clear advice on learning, growing your career, and building real software with AI. Summary coming soon.":
    "Conversas diretas sobre aprendizado, carreira e como construir software de verdade com IA. Resumo em breve.",

  // Entry page chrome
  "Search sections, prompts, or notes...": "Buscar seções, prompts ou notas...",
  "ON THIS PAGE": "NESTA PÁGINA",
  "The 6-Step Workflow": "O fluxo em 6 etapas",
  "6 steps": "6 etapas",
  "What works & what to avoid": "O que funciona e o que evitar",
  "Habits": "Hábitos",
  "Ready-to-use skills": "Skills prontas para usar",
  "Key points": "Pontos principais",
  "Workflow": "Fluxo",
  "steps": "etapas",
  "STEP": "ETAPA",
  "Key takeaways": "Principais aprendizados",
  "Recommended reading": "Livros recomendados",
  "All summaries": "Todos os resumos",
  "Page contents": "Índice da página",
  "On this page": "Nesta página",
  "STAGE": "ESTÁGIO",
  "SOURCE": "FONTE",
  "Coming soon": "Em breve",
  "Summary": "Resumo",
  "Good Habits": "Boas Práticas",
  "What works": "O que funciona",
  "What to avoid": "O que evitar",
  "Takeaways": "Na Prática",
  "Click to copy": "Clique para copiar",
  "Summary not found": "Resumo não encontrado",
  "Back to home": "Voltar ao início",

  // Sources page (/fontes)
  "Curated Sources": "Fontes Selecionadas",
  "2 summaries a week": "2 resumos por semana",
  "Where our summaries come from.": "De onde vêm os nossos resumos.",
  "We follow podcasts, interviews, articles, research papers, books, and open prompt libraries — turning hours of dense material into short, practical reads twice a week.":
    "Acompanhamos podcasts, entrevistas, artigos, estudos, livros e coleções de prompts para transformar horas de material denso em leituras curtas e práticas, duas vezes por semana.",
  "Filter sources by format": "Filtrar fontes por formato",
  "All formats (6)": "Todos os formatos (6)",
  "Podcasts & Interviews": "Podcasts e Entrevistas",
  "Articles & Research": "Artigos e Estudos",
  "Books & Prompts": "Livros e Prompts",
  "A deep dive into the 6-step coding workflow, why staying under 150k tokens matters, and why humans still own long-term code quality.":
    "Conversa sobre o fluxo em 6 etapas, por que evitar conversas longas demais faz diferença e por que a visão de longo prazo continua sendo humana.",
  "Published": "Publicado",
  "Read summary": "Ler resumo",
  "ARTICLE · ANTHROPIC": "ARTIGO · ANTHROPIC",
  "When a simple step-by-step workflow works better than an autonomous AI agent — and how to keep tools easy to understand.":
    "Quando um fluxo simples passo a passo funciona melhor do que um agente autônomo — e como manter as ferramentas fáceis de usar.",
  "Read notes": "Ver notas",
  "RESEARCH · STANFORD": "ESTUDO · STANFORD",
  "Why AI models pay most attention to the start and end of a chat — and how keeping context short prevents forgotten rules.":
    "Por que os modelos prestam mais atenção no início e no fim da conversa — e como resumir o contexto evita que regras sejam esquecidas.",
  "See takeaways": "Ver aprendizados",
  "BOOK · OUSTERHOUT": "LIVRO · OUSTERHOUT",
  "How to design clean, self-contained modules so both humans and AI can change code without breaking unrelated features.":
    "Como desenhar módulos claros e independentes para que humanos e IA consigam mudar o código sem quebrar o resto do sistema.",
  "Reading list": "Estante base",
  "View books": "Ver estante",
  "PROMPTS · REPOSITORY": "PROMPTS · REPOSITÓRIO",
  "Matt Pocock's Skills Pack": "Pacote de Skills do Matt Pocock",
  "Ready-to-copy prompts for planning, writing short specs, reviewing risky changes, and preventing recurring bugs.":
    "Prompts prontos para alinhar o plano, escrever especificações curtas, revisar mudanças arriscadas e evitar erros repetidos.",
  "Copy prompts": "Copiar prompts",
  "INTERVIEW · UP NEXT": "ENTREVISTA · EM BREVE",
  "AI in Small Teams": "IA em Times Pequenos",
  "How small teams run AI tasks in parallel and ship fast without breaking production.":
    "Como times enxutos usam IA em paralelo e colocam código no ar rápido, sem perder estabilidade.",
  "Search sources, podcasts, or summaries...": "Buscar fontes, podcasts ou resumos...",
  "Summary: Matt Pocock × NetworkChuck": "Resumo: Matt Pocock × NetworkChuck",

  // Skills & Prompts page (/skills)
  "Ready-to-use prompts for every step of coding with AI.":
    "Prompts prontos para cada etapa de programar com IA.",
  "Copy these six prompts — adapted from the Matt Pocock × NetworkChuck workflow — to plan better, avoid messy code, and catch bugs early.":
    "Copie estes seis prompts — inspirados no método de Matt Pocock × NetworkChuck — para planejar melhor, evitar código bagunçado e pegar erros mais cedo.",
  "Filter prompts by stage": "Filtrar prompts por etapa",
  "All": "Todos",
  "All (6)": "Todos (6)",
  "Planning": "Planejamento",
  "Building": "Construção",
  "Review & Improvement": "Revisão e Melhoria",
  "Gets the AI to read your project docs first and ask clarifying questions before writing any code.":
    "Faz a IA ler os documentos do projeto primeiro e tirar dúvidas antes de sair escrevendo código.",
  "Read our project docs and decision notes (docs/glossary.md, docs/adr/*.md). Ask me about anything unclear before proposing a plan or code.":
    "Leia a documentação e as notas de decisão do projeto (docs/glossary.md, docs/adr/*.md). Me pergunte sobre qualquer ponto em aberto antes de propor um plano ou escrever código.",
  "Step 1": "Etapa 1",
  "Turn a chat into a clear plan": "Transformar a conversa em um plano",
  "Saves what you agreed on into a short plan listing the goal, what 'done' looks like, and what to leave out.":
    "Organiza o que foi combinado em um documento curto com objetivo, critérios de conclusão e o que fica fora do escopo.",
  "Turn our discussion into a short spec.md with: Goal, What Done Looks Like, Out of Scope, and Risks.":
    "Transforme nossa conversa em um arquivo spec.md curto com: Objetivo, Critérios de Conclusão, Fora de Escopo e Riscos.",
  "Step 2": "Etapa 2",
  "Build one small task at a time": "Implementar uma tarefa pequena por vez",
  "Keeps the AI focused on a single task so the conversation stays short and accurate (under ~150k tokens).":
    "Mantém a IA focada em uma única tarefa por vez para a conversa continuar curta e precisa (abaixo de ~150 mil tokens).",
  "Implement only Task #2 from spec.md. Don't change unrelated files, and verify your work with tests.":
    "Implemente apenas a Tarefa #2 do spec.md. Não altere arquivos fora desse escopo e valide o resultado com testes.",
  "Steps 3 & 4": "Etapas 3 e 4",
  "Review by risk, not line by line": "Revisar por risco, não linha por linha",
  "Spot changes that are hard to undo, see what else could break, and check that the result matches your plan.":
    "Identifica o que é difícil de desfazer, mostra o que mais pode ser afetado e confere se o código segue o plano.",
  "Review these changes focusing on: 1) hard-to-reverse decisions (database or public APIs), 2) what else in the app could break, and 3) anything that drifts from spec.md.":
    "Revise estas mudanças focando em: 1) decisões difíceis de reverter (banco de dados ou APIs públicas), 2) o que mais no app pode ser afetado e 3) qualquer desvio do spec.md.",
  "Step 5": "Etapa 5",
  "Turn recurring mistakes into rules": "Transformar erros repetidos em regras",
  "Converts feedback from code reviews into automated checks — lint rules, types, or tests — so the same bug doesn't come back.":
    "Transforma comentários de revisão em proteções automáticas — regras de lint, tipos ou testes — para o mesmo erro não voltar.",
  "Based on the review comments in this PR, suggest a linter rule, TypeScript check, or test that prevents this mistake from happening again.":
    "Com base nos comentários de revisão deste PR, sugira uma regra de lint, verificação de tipo ou teste para impedir que esse erro aconteça de novo.",
  "Step 6": "Etapa 6",
  "Simplify tangled code": "Simplificar código complicado",
  "Finds overly split, messy files and suggests how to group them behind a cleaner, easier-to-test interface.":
    "Encontra arquivos muito espalhados e dependentes entre si e sugere como reuni-los em blocos mais simples e fáceis de testar.",
  "Look at this folder, point out where files are too tangled together, and suggest how to simplify them into a clean module with a small public interface.":
    "Analise esta pasta, aponte onde o código está amarrado demais entre si e sugira como simplificar em um módulo limpo e fácil de usar.",
  "Code Health": "Saúde do Código",
  "Search prompts, skills, or summaries...": "Buscar prompts, skills ou resumos...",

  // Field Notes / Digital Garden page (/jardim)
  "Digital Garden": "Jardim Digital",
  "Field Notes": "Notas de Campo",
  "Ideas and practical notes organized by how tested they are — from early seeds to core guides proven in real projects.":
    "Ideias e anotações práticas organizadas pelo nível de maturidade — de primeiras anotações a guias já testados em projetos reais.",
  "Filter by maturity stage": "Filtrar por estágio",
  "All notes (6)": "Todas as notas (6)",
  "Simple outside, powerful inside: why clean modules help AI":
    "Simples por fora, completo por dentro: módulos que facilitam o trabalho da IA",
  "Why shorter chats (under ~150k tokens) get better code":
    "Por que conversas menores (até ~150 mil tokens) geram código melhor",
  "Reviewing by risk: easy-to-undo vs. hard-to-reverse changes":
    "Revisando por risco: o que é fácil vs. difícil de desfazer",
  "Running AI tasks in parallel without code conflicts":
    "Rodando tarefas com IA em paralelo sem conflitos de código",
  "Open source with AI: why good bug reports beat rushed PRs":
    "Open source com IA: por que bons relatos de bug valem mais que PRs apressados",
  "Search notes...": "Buscar notas...",
  "Reading List": "Estante Recomendada",
  "Books that sharpen your engineering judgment":
    "Livros que fortalecem sua visão de longo prazo",

  // Editorial panel (/editorial)
  "EDITORIAL PANEL · HUMAN REVIEW": "PAINEL EDITORIAL · REVISÃO HUMANA",
  "RESTRICTED ACCESS": "ACESSO RESTRITO",
  "Editorial Panel": "Painel Editorial",
  "Editor-only area. Nothing is published without your approval.":
    "Área exclusiva do editor. Nada é publicado sem a sua aprovação.",
  "ADMIN PASSWORD": "SENHA DE ADMIN",
  "Wrong password.": "Senha incorreta.",
  "Signing in...": "Entrando...",
  "Sign in": "Entrar",
  "Access is locked: no admin password has been set on the server.":
    "O acesso está bloqueado: nenhuma senha de admin foi configurada no servidor.",
  "Something went wrong.": "Algo deu errado.",
  "Summary approved and published to the site.": "Resumo aprovado e publicado no site.",
  "Draft moved to Rejected.": "Rascunho movido para Recusados.",
  "Summary unpublished and moved back to Pending.": "Resumo despublicado e devolvido para Pendentes.",
  "Changes saved.": "Alterações salvas.",
  "New draft created.": "Novo rascunho criado.",
  "Signed out.": "Sessão encerrada.",
  "drafts waiting": "rascunhos aguardando",
  "View public site": "Ver site público",
  "View site": "Ver site",
  "Sign out": "Sair",
  "Editorial Approval Queue": "Fila de Aprovação Editorial",
  "Review, edit, or reject summaries before publishing them to the site. Only what you approve goes live.":
    "Revise, edite ou recuse resumos antes de publicar no site. Só o que você aprovar vai ao ar.",
  "Queue status": "Status da fila",
  "Pending": "Pendentes",
  "Approved": "Aprovados",
  "Rejected": "Recusados",
  "AWAITING REVIEW": "AGUARDANDO REVISÃO",
  "APPROVED & PUBLISHED": "APROVADO E PUBLICADO",
  "REJECTED": "RECUSADO",
  "Queued summaries": "Lista de resumos na fila",
  "Drafts": "Rascunhos",
  "New": "Novo",
  "No items in this queue.": "Nenhum item nesta fila.",
  "Untitled": "Sem título",
  "Summary editor and preview": "Editor e prévia do resumo",
  "Unpublish": "Despublicar",
  "Reject": "Recusar",
  "Save live": "Salvar no ar",
  "Approve and publish": "Aprovar e publicar",
  "Preview": "Prévia",
  "PREVIEW, not published": "PRÉVIA, não publicado",
  "Back to editorial": "Voltar ao editorial",
  "Page not found": "Página não encontrada",
  "ORIGINAL SOURCE (URL / REFERENCE)": "FONTE ORIGINAL (URL / REFERÊNCIA)",
  "MATURITY STAGE": "ESTÁGIO",
  "FORMAT": "FORMATO",
  "Skill": "Skill",
  "COMMAND (E.G. /GRILL-WITH-DOCS)": "COMANDO (EX.: /GRILL-WITH-DOCS)",
  "SKILL CATEGORY": "CATEGORIA DA SKILL",
  "STEP LABEL (E.G. STEP 1)": "ETAPA (EX.: ETAPA 1)",
  "SKILL TITLE": "TÍTULO DA SKILL",
  "SHORT DESCRIPTION": "DESCRIÇÃO CURTA",
  "PROMPT (COPYABLE)": "PROMPT (COPIÁVEL)",
  "Add a command (e.g. /grill-with-docs) before publishing.":
    "Inclua um comando (ex.: /grill-with-docs) antes de publicar.",
  "Article": "Artigo",
  "Video": "Vídeo",
  "Book": "Livro",
  "SOURCE LINE (E.G. PODCAST · LATENT SPACE · 1H 18M)":
    "LINHA DE ORIGEM (EX.: PODCAST · LATENT SPACE · 1H 18M)",
  "SUMMARY TITLE": "TÍTULO DO RESUMO",
  "SHORT SUMMARY (CARD PREVIEW)": "RESUMO CURTO (PRÉVIA DO CARD)",
  "KEY POINTS (EDITABLE)": "PONTOS PRINCIPAIS (EDITÁVEL)",
  "KICKER (E.G. FIELD REPORT)": "CHAMADA (EX.: RELATO DE CAMPO)",
  "HUB TOPIC": "TEMA NA HOME",
  "HUB LAYOUT": "LAYOUT NA HOME",
  "Card": "Card",
  "Featured": "Destaque",
  "Banner": "Faixa",
  "SHOWN TO": "MOSTRAR PARA",
  "PORTUGUESE (OPTIONAL)": "PORTUGUÊS (OPCIONAL)",
  "Leave blank to keep using the built-in English → PT-BR dictionary. Fill these in for new guides that are not in the dictionary yet.":
    "Deixe em branco para continuar usando o dicionário inglês → PT-BR. Preencha só em guias novos que ainda não estão no dicionário.",
  "TITLE (PT-BR)": "TÍTULO (PT-BR)",
  "SHORT SUMMARY (PT-BR)": "RESUMO CURTO (PT-BR)",
  "KEY POINTS (PT-BR)": "PONTOS PRINCIPAIS (PT-BR)",
  "Saving here updates the published page.": "Salvar aqui atualiza a página publicada.",
  "Saving doesn't publish — only “Approve” puts it live.":
    "Salvar não publica — só “Aprovar” leva ao ar.",
  "Save": "Salvar",
  "Select or create a draft.": "Selecione ou crie um rascunho.",
  "Draft not found.": "Rascunho não encontrado.",
  "Add a title before publishing.": "Dê um título antes de publicar.",
  "Not authorized.": "Não autorizado.",
};

// Long-form article dictionaries are registered by the entry route so hub pages
// don't download ~90 KB of Portuguese article copy. Base keys still win.
const extraPt: Record<string, string>[] = [];
const extraPtSeen = new WeakSet<object>();

export function registerPt(dict: Record<string, string>) {
  if (extraPtSeen.has(dict)) return;
  extraPtSeen.add(dict);
  extraPt.push(dict);
}

export function translatePt(text: string): string {
  const base = BASE_PT[text];
  if (base !== undefined) return base;
  for (const dict of extraPt) {
    const value = dict[text];
    if (value !== undefined) return value;
  }
  return text;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  return () => observer.disconnect();
}

/** The language lives on <html data-lang>, so every component re-renders together when it changes. */
export function useLang() {
  const lang = useSyncExternalStore<Lang>(
    subscribe,
    () => (document.documentElement.dataset.lang === "pt" ? "pt" : "en"),
    () => "en",
  );
  const setLang = (next: Lang) => {
    document.documentElement.dataset.lang = next;
    document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
  };
  const t = (text: string) => (lang === "pt" ? translatePt(text) : text);
  return { lang, setLang, t };
}
