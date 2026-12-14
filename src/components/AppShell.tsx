"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Clock,
  Compass,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  RefreshCw,
  Search,
  Settings,
  Target,
  X,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDateBR } from "@/lib/timezone";
import { PersistentTimerBar } from "@/components/PersistentTimerBar";
import type {
  Discipline,
  ScheduleActivity,
  SessionEvent,
  StudentProfile,
  StudyPreferences,
  StudySession,
} from "@/types/domain";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/disciplinas", label: "Disciplinas", icon: BookOpen },
  { href: "/aulas", label: "Aulas & Fórmulas", icon: GraduationCap },
  { href: "/cronograma", label: "Cronograma", icon: Clock },
  { href: "/calendario", label: "Calendário", icon: CalendarDays },
  { href: "/simulados", label: "Simulados", icon: Target },
  { href: "/revisoes", label: "Revisões", icon: RefreshCw },
  { href: "/desempenho", label: "Desempenho & Prontidão", icon: BarChart3 },
  { href: "/biblioteca", label: "Biblioteca", icon: FolderKanban },
  { href: "/relatorios", label: "Relatórios", icon: FileText },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function AppShell({
  profile,
  preferences,
  disciplines,
  openSession,
  openSessionEvents,
  nextActivity,
  overallSyllabusProgressPercent,
  children,
}: {
  profile: StudentProfile;
  preferences: StudyPreferences;
  disciplines: Discipline[];
  openSession: StudySession | null;
  openSessionEvents: SessionEvent[];
  nextActivity: ScheduleActivity | null;
  overallSyllabusProgressPercent: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteIndex, setPaletteIndex] = useState(0);

  const todayFormatted = formatDateBR(new Date(), profile.timezone);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const quickJumpTargets = useMemo(() => {
    const pages = NAV_ITEMS.map((item) => ({
      href: item.href,
      label: item.label,
      category: "Página",
    }));
    const discTargets = disciplines.map((d) => ({
      href: `/disciplinas/${d.slug}`,
      label: `${d.code} — ${d.name}`,
      category: "Disciplina",
    }));
    const all = [...pages, ...discTargets];
    const q = paletteQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (t) =>
        t.label.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
    );
  }, [disciplines, paletteQuery]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.replace("/login");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060a13] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar Desktop */}
      <aside
        aria-label="Navegação principal"
        className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-800/90 bg-[#080d19]"
      >
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 text-cyan-300">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-wide text-slate-100">
              PP PILOT STUDY
            </div>
            <div className="text-[11px] text-slate-400">Preparação PP • ANAC</div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600/20 text-cyan-200 border border-blue-500/30"
                    : "text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <div className="rounded-lg bg-[#0c1322] border border-slate-800 p-3 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span>Progresso curricular</span>
              <span className="font-mono text-slate-200">
                {overallSyllabusProgressPercent.toFixed(0)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-cyan-400 rounded-full transition-all"
                style={{ width: `${Math.min(100, overallSyllabusProgressPercent)}%` }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-slate-500">
              Cobertura dos tópicos (não indica prontidão de prova).
            </p>
          </div>

          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Saindo..." : "Sair da conta"}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-[#080d19]/95 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 text-cyan-300">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <div className="text-xs font-bold tracking-wide">PP PILOT STUDY</div>
            <div className="text-[11px] text-slate-400">{todayFormatted}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPaletteQuery("");
              setPaletteOpen(true);
            }}
            className="rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
            aria-label="Busca rápida"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800"
            aria-label="Abrir menu de navegação"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#080d19] border-r border-slate-800 flex flex-col p-4">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <span className="text-sm font-bold">PP PILOT STUDY</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-blue-600/20 text-cyan-200 border border-blue-500/30"
                        : "text-slate-300 hover:bg-slate-800/60"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-xs text-slate-300"
            >
              <LogOut className="h-4 w-4" />
              Sair da conta
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between border-b border-slate-800/80 bg-[#080d19]/70 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300">
              Olá, <strong className="text-white">{profile.full_name}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="text-xs font-mono text-cyan-300">
              {todayFormatted} ({profile.timezone})
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => {
                setPaletteQuery("");
                setPaletteOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700/90 bg-[#0c1322] px-3 py-1.5 text-slate-300 hover:border-cyan-500/40 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-cyan-300" />
              <span>Ir para...</span>
              <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                Ctrl K
              </kbd>
            </button>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Supabase sincronizado
            </span>
            <Link
              href="/configuracoes"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-slate-300 hover:bg-slate-800"
            >
              <Settings className="h-3.5 w-3.5" />
              Configurações
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          <PersistentTimerBar
            openSession={openSession}
            openSessionEvents={openSessionEvents}
            preferences={preferences}
            disciplines={disciplines}
            nextActivity={nextActivity}
          />
          {children}
        </main>
      </div>

      {/* Paleta de Navegação Rápida (Ctrl+K) */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 pt-20 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Navegação rápida"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#0c1322] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-slate-800 px-4 py-3">
              <Search className="h-4 w-4 text-cyan-300 shrink-0" />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => {
                  setPaletteQuery(e.target.value);
                  setPaletteIndex(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setPaletteIndex((i) =>
                      Math.min(Math.max(0, quickJumpTargets.length - 1), i + 1)
                    );
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setPaletteIndex((i) => Math.max(0, i - 1));
                  } else if (e.key === "Enter" && quickJumpTargets.length > 0) {
                    e.preventDefault();
                    const chosen =
                      quickJumpTargets[Math.min(paletteIndex, quickJumpTargets.length - 1)];
                    if (chosen) {
                      setPaletteOpen(false);
                      router.push(chosen.href);
                    }
                  }
                }}
                placeholder="Buscar página ou disciplina (ex: Navegação, Revisões, PDF)..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Esc
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
              {quickJumpTargets.length === 0 ? (
                <div className="p-4 text-xs text-slate-400">
                  Nenhum resultado encontrado.
                </div>
              ) : (
                quickJumpTargets.map((t, idx) => (
                  <button
                    key={t.href}
                    type="button"
                    onClick={() => {
                      setPaletteOpen(false);
                      router.push(t.href);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-xs ${
                      idx === paletteIndex ? "bg-blue-600/25" : "hover:bg-blue-600/20"
                    }`}
                  >
                    <span className="font-medium text-slate-100">{t.label}</span>
                    <span className="text-[11px] text-cyan-300">{t.category}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Quick Bar */}
      <nav
        aria-label="Atalhos móveis"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-800 bg-[#080d19]/95 backdrop-blur grid grid-cols-5 text-[11px]"
      >
        {[
          { href: "/", label: "Hoje", icon: LayoutDashboard },
          { href: "/cronograma", label: "Plano", icon: Clock },
          { href: "/simulados", label: "Simulados", icon: Target },
          { href: "/revisoes", label: "Revisões", icon: RefreshCw },
          { href: "/desempenho", label: "Evolução", icon: BarChart3 },
        ].map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-2 gap-0.5 ${
                active ? "text-cyan-300" : "text-slate-400"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
