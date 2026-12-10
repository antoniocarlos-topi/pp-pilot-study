# PP PILOT STUDY

Plataforma pessoal inteligente de organização, acompanhamento e otimização da preparação para a prova teórica de **Piloto Privado (PP)** da ANAC.

> **Aviso de escopo:** O PP PILOT STUDY é um gestor pessoal de estudos. **Não é** um produto oficial, certificado ou endossado pela ANAC, não substitui instrução aeronáutica ou bibliografia oficial, não garante aprovação e não hospeda banco de questões do Aero Simulados. O Índice de Prontidão é uma métrica interna de acompanhamento.

---

## 1. Funcionalidades Principais

- **Perfil Inicial do Estudante (editável):**
  - Idioma `pt-BR`, fuso `America/Fortaleza`, formato `DD/MM/AAAA` e `24h`.
  - Carga diária de `6h` (seg–sáb, início padrão `14:00`) e domingo leve de `3h`, separando explicitamente **tempo efetivo de estudo** e **pausas**.
  - Prioridade inicial elevada em **Regulamentos de Tráfego Aéreo**, adaptada dinamicamente conforme novos resultados.
  - Registros históricos iniciais (Seção 18) importados sem fabricar datas ou contagens de questões, com Meteorologia marcada como aproximada (~50% em avaliação posterior).
- **Motor Inteligente de Cronograma (`src/domain/schedule-engine.ts`):**
  - Pontuação auditável com pesos configuráveis (padrão: 30% desempenho insuficiente, 25% urgência de revisão, 15% recorrência de erros, 15% cobertura, 10% prioridade manual, 5% dias sem contato).
  - Garante exposição semanal às 5 disciplinas com teto configurável (padrão 35%).
  - Preserva atividades concluídas ao regenerar, evita sobreposição acidental e não empilha tarefas atrasadas em carga impossível.
  - Gera análise de adaptação semanal.
- **Temporizador Persistente (`src/domain/timer-engine.ts`):**
  - Baseado em timestamps persistidos no PostgreSQL (`started_at`, `last_resumed_at`, `accumulated_effective_seconds`, `accumulated_pause_seconds`) e trilha em `session_events`.
  - Restaura após recarregar ou reabrir o navegador sem contar pausas como estudo efetivo.
- **Aero Simulados (Fluxo Manual — `src/domain/evaluations-engine.ts`):**
  - Registro manual de testes por disciplina/assunto e simulados completos (com detalhamento por disciplina sem dupla contagem).
  - Cálculo automático do percentual: `(acertos / total) × 100`.
  - Controle manual auditável de créditos (`record_aero_credit_movement`).
  - Link externo configurável pelo usuário.
- **Revisões Espaçadas (`src/domain/review-engine.ts`):**
  - Intervalos iniciais `[1, 3, 7, 14, 30]` dias (editáveis), adaptados pelo desempenho e tamanho da amostra, preservando histórico em `review_history`.
- **Desempenho & Índice de Prontidão (`src/domain/readiness-engine.ts`):**
  - Gráficos e tabelas baseados exclusivamente em registros reais persistidos.
  - Índice 0–100 (40/20/15/15/10) com redistribuição dinâmica quando categorias não têm dados, penalidade de desequilíbrio entre matérias, nível de confiança (Baixo/Moderado/Alto) e bloqueio de estimativa antes dos critérios mínimos (`"Aguardando dados suficientes para estimar sua preparação."`).
- **Conteúdo Programático, Biblioteca, Calendário e Relatórios:**
  - 5 disciplinas oficiais (IS 00-003H) com módulos/assuntos/subassuntos editáveis e arquiváveis, diferenciando fontes oficiais verificadas de itens pendentes de validação.
  - Biblioteca de materiais com validação de links e limites de arquivo.
  - Calendário diário/semanal/mensal com detecção de conflitos ao reagendar.
  - Relatórios diário, semanal e mensal com exportação **CSV (UTF-8 BOM)** e **PDF**.

---

## 2. Arquitetura e Tecnologias

- **Front-end / Full Stack:** Next.js (App Router) + React + TypeScript (`strict`).
- **Estilo:** Tailwind CSS (tema escuro aeronáutico).
- **Validação:** Zod (`src/lib/validation/schemas.ts`).
- **Persistência e Autenticação:** Supabase (PostgreSQL + Supabase Auth + `@supabase/ssr`) com Row Level Security (RLS) em todas as tabelas privadas.
- **Exportação:** `jspdf` + `jspdf-autotable` e gerador CSV RFC-4180 com BOM UTF-8.
- **Testes:** Vitest + Testing Library (`jsdom`).

Estrutura de camadas:
- `src/types/` — Modelos e contratos de domínio.
- `src/domain/` — Algoritmos puros e testáveis (cronograma, temporizador, avaliações, revisões, prontidão, relatórios).
- `src/lib/` — Fuso horário (`America/Fortaleza`), validação de env e schemas Zod, clientes Supabase.
- `src/services/` — Bootstrap idempotente do estudante e consulta consolidada do workspace.
- `src/app/actions/` — Server Actions validadas e autenticadas.
- `src/components/` e `src/app/` — Interface responsiva desktop/mobile.
- `supabase/migrations/` — Migrations SQL versionadas, RLS e funções transacionais.

---

## 3. Instalação e Execução Local

### Pré-requisitos
- Node.js 20+ (validado em Node v24.14.0)
- Conta/Projeto no [Supabase](https://supabase.com)

### Passos

1. **Instalar dependências:**
   ```bash
   npm install
   ```

2. **Configurar o Supabase:**
   - Crie um projeto no Supabase Dashboard.
   - No **SQL Editor** do Supabase (ou via Supabase CLI), execute na ordem:
     1. `supabase/migrations/202612080001_initial_schema.sql`
     2. `supabase/migrations/202612080002_rls_and_seed.sql`
     3. `supabase/migrations/202612080003_storage_and_polish.sql`
     4. `supabase/migrations/202612090001_perf_indexes.sql`

3. **Configurar variáveis de ambiente:**
   - Copie `.env.example` para `.env.local`:
     ```bash
     cp .env.example .env.local
     ```
   - Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - **Nunca** coloque a chave `service_role` em variáveis `NEXT_PUBLIC_*` ou no front-end.

4. **Executar em desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`. Se `.env.local` ainda não estiver configurado, a aplicação exibirá automaticamente a página de orientação `/configurar-supabase`.

5. **Executar lint, checagem de tipos, testes e builds (local e GitHub Pages):**
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   npm run build:pages
   ```

## 4. Publicação no GitHub Pages (`github.io`)

O repositório inclui exportação estática configurada (`output: "export"` via `npm run build:pages`, `public/.nojekyll`, `scripts/fix-static-export-rsc.mjs`) e o workflow automático [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml).

Para deixar o site no ar em `https://antoniocarlos-topi.github.io/pp-pilot-study/`:
1. No GitHub (`Settings → Secrets and variables → Actions → Variables`), cadastre:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
2. No GitHub (`Settings → Pages → Build and deployment → Source`), selecione **GitHub Actions**.
3. No painel **Actions**, execute (ou reexecute) o workflow **Deploy to GitHub Pages**.
4. No Supabase Dashboard (`Authentication → URL Configuration → Redirect URLs`), inclua `https://antoniocarlos-topi.github.io/pp-pilot-study/**` caso utilize confirmação/links por e-mail.

---

## 5. Limitações Conhecidas e Integrações Não Disponíveis

- **Aero Simulados:** Não há integração automática por API (não existe documentação/credencial pública oficial); todo registro de questões, simulados e créditos é feito manualmente pelo fluxo auditável da aplicação.
- **Conteúdo programático granular:** A existência das 5 disciplinas e critérios do exame está confirmada na **IS 00-003H** da ANAC; os subtópicos didáticos iniciais são marcados como `pending_validation` para conferência contra o Apêndice D vigente e podem ser editados livremente pelo estudante.
- **Autenticação e Banco:** Exigem projeto Supabase ativo com as migrations aplicadas e variáveis configuradas em `.env.local`.
