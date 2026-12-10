# PP PILOT STUDY — Registro de Progresso (`PROJECT_STATUS.md`)

**Última atualização:** 2026-12-10  
**Estado:** Arquitetura adaptada e validada para exportação estática no GitHub Pages (`output: "export"`, `basePath: "/pp-pilot-study"`, `.github/workflows/deploy-pages.yml`), mantendo build local (`npm run build` / `npm run start`) 100% funcional.

## Arquitetura de Hospedagem no GitHub Pages & Camada Cliente

1. **Workspace Reativo no Cliente:**
   - [workspace-sync.ts](src/lib/workspace-sync.ts) e [WorkspaceProvider.tsx](src/components/WorkspaceProvider.tsx): sincronização reativa centralizada via `@supabase/ssr` (`createSupabaseBrowserClient`) e PostgreSQL RLS, eliminando dependências server-only (`next/headers`, `revalidatePath`, `proxy.ts`, `route.ts`).
   - [AuthenticatedShell.tsx](src/components/AuthenticatedShell.tsx) e páginas em `src/app/`: guarda de sessão no cliente com redirecionamento para `/login` ou `/configurar-supabase`, além de `generateStaticParams` em [src/app/disciplinas/[slug]/page.tsx](src/app/disciplinas/[slug]/page.tsx) e [DisciplineSlugView.tsx](src/components/DisciplineSlugView.tsx).
   - [src/app/auth/callback/page.tsx](src/app/auth/callback/page.tsx): troca de código de confirmação compatível com hospedagem estática.
2. **Export Estático & Workflow GitHub Pages:**
   - [next.config.ts](next.config.ts): modo condicional `GITHUB_PAGES=true` (`output: "export"`, `trailingSlash: true`, `basePath: "/pp-pilot-study"`, `images: { unoptimized: true }`).
   - [public/.nojekyll](public/.nojekyll) e [scripts/fix-static-export-rsc.mjs](scripts/fix-static-export-rsc.mjs): garantem entrega dos assets `_next/` e aliases dos payloads `__PAGE__.txt` sem erros 404.
   - [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml): pipeline automático de `lint`, `typecheck`, `vitest`, `build:pages` e deploy no GitHub Pages usando variáveis de ambiente do repositório.

## Verificações Finais

- `npm run lint`: **0 erros, 0 avisos** (`LINT=0`).
- `npm run typecheck`: **0 erros** (`TSC=0`).
- `npm test`: **2 arquivos, 18/18 testes passando** (`TEST=0`).
- `npm run build`: **Sucesso** (`BUILD=0`, 22 caminhos estáticos/SSG gerados).
- `npm run build:pages`: **Sucesso** (`PAGES=0`, 22 caminhos estáticos/SSG + 19 aliases RSC).
- **Playwright ao vivo sobre o bundle estático `out/` servido em `/pp-pilot-study/` (porta `3002`, usuário `pedro@pppilot.local`):**
  - Paleta `Ctrl+K` (`ArrowDown` + `Enter` -> `/pp-pilot-study/disciplinas/`) e abertura de `/disciplinas/teoria-de-voo/` com `topicEditCount: 6`.
  - Responsividade mobile (`390×844`) validada com `hasOverflow: false` (`scrollWidth: 382`, `innerWidth: 390`) nas 11 rotas testadas.
  - **0 erros de console**, **0 erros de página** e **0 respostas HTTP >= 400** (`non200: []`).
