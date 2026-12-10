# PP PILOT STUDY — Registro de Progresso (`PROJECT_STATUS.md`)

**Última atualização:** 2026-12-10  
**Estado:** Auditoria final, correções de consistência e integridade, testes automatizados, build de produção e validação ao vivo concluídos.

## Melhorias de Desempenho, Tipografia e UX Aplicadas

1. **Desempenho e Velocidade de Navegação:**
   - [workspace-data.ts](src/services/workspace-data.ts): eliminada a ida sequencial redundante a `ensureWorkspaceInitialized` em acessos subsequentes (`seed_completed === true`), com `React.cache` por requisição.
   - [202612090001_perf_indexes.sql](supabase/migrations/202612090001_perf_indexes.sql) (`pp_pilot_0006_perf_indexes` aplicada no Supabase): 7 índices compostos/parciais em `schedule_activities`, `study_sessions`, `evaluations`, `materials`, `syllabus_topics` e `reviews`.
   - [loading.tsx](src/app/loading.tsx): skeleton instantâneo em streaming nas transições de rota.
   - [ReportsClient.tsx](src/components/ReportsClient.tsx): carregamento dinâmico sob demanda de `jspdf`/`jspdf-autotable` apenas ao clicar em **Exportar PDF**.
2. **Tipografia e Polimento Visual:**
   - [layout.tsx](src/app/layout.tsx) e [globals.css](src/app/globals.css): configurados `Plus Jakarta Sans` (`--font-display`), `Inter` (`--font-sans`) e `JetBrains Mono` (`--font-mono` com `tabular-nums`) via `@theme inline` do Tailwind CSS v4.
   - [primitives.tsx](src/components/ui/primitives.tsx): fechamento por `Escape` e clique externo em `ConfirmModal`.
3. **Experiência Aeronáutica e Fluxo entre Módulos:**
   - [AppShell.tsx](src/components/AppShell.tsx): paleta rápida **`Ctrl+K`** com navegação por teclado (`ArrowDown`, `ArrowUp`, `Enter`, `Esc`).
   - [DashboardClient.tsx](src/components/DashboardClient.tsx): banner **Flight Deck** com contagem regressiva/horizonte, referência da banca ANAC, saldo de créditos do Aero Simulados e progresso diário.
   - [DisciplinesClient.tsx](src/components/DisciplinesClient.tsx) e [ReviewsClient.tsx](src/components/ReviewsClient.tsx): botões **Estudar** e **Cronometrar** em 1 clique ligados diretamente ao temporizador persistente.
   - [PerformanceClient.tsx](src/components/PerformanceClient.tsx): barra visual de aproveitamento com marcador dos **70% ANAC** e delta vs referência histórica inicial.
4. **Correções de Consistência e Validações da Auditoria Final:**
   - [schedule-timer-actions.ts](src/app/actions/schedule-timer-actions.ts) e [CalendarClient.tsx](src/components/CalendarClient.tsx): criada `updateAndRescheduleActivityAction` para validar intervalo e conflito de horário antes de persistir detalhes e reagendamento em uma única atualização atômica com registro em `audit_logs`.
   - [ReviewsClient.tsx](src/components/ReviewsClient.tsx): adicionada validação explícita ao concluir revisão exigindo `qCount > 0` e aproveitamento entre 0% e 100%, além de `ConfirmModal` antes de cancelar uma revisão agendada.
   - [DisciplinesClient.tsx](src/components/DisciplinesClient.tsx): adicionada edição de `learning_status` no modal de edição de assuntos e subassuntos (`editingTopic` -> `updateTopicAction`).
   - [SimuladosClient.tsx](src/components/SimuladosClient.tsx): limpeza dos campos de seções e créditos após salvar simulado completo e campo `editContext` no modal de edição quando marcado como aproximado.
   - [PerformanceClient.tsx](src/components/PerformanceClient.tsx): isolamento correto dos filtros por disciplina/tipo em `aggregateEvaluations` e `monthlyBreakdown`.

## Verificações Finais

- `npm run lint`: **0 erros, 0 avisos** (`LINT=0`).
- `npm run typecheck`: **0 erros** (`TSC=0`).
- `npm test`: **2 arquivos, 18/18 testes passando** (`TEST=0`).
- `npm run build`: **Sucesso** (`BUILD=0`, 17 rotas).
- **Playwright ao vivo (`next start -p 3001`, usuário `pedro@pppilot.local`):**
  - Paleta `Ctrl+K` validada com `ArrowDown` + `Enter` (`/disciplinas`) e busca `"Simulados"` + `Enter` (`/simulados`).
  - Filtros de `/desempenho`, modal de edição de assunto em `/disciplinas/teoria-de-voo` (7 opções de `learning_status`) e zero erros de console/página/HTTP 5xx.
  - Responsividade mobile (`390×844`) validada com `hasOverflow: false` (`scrollWidth: 382`, `innerWidth: 390`) nas 10 rotas principais (`/`, `/cronograma`, `/disciplinas`, `/revisoes`, `/simulados`, `/desempenho`, `/calendario`, `/biblioteca`, `/relatorios`, `/configuracoes`).
