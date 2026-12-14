import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  materialInputSchema,
  settingsUpdateSchema,
} from "@/lib/validation/schemas";
import {
  formatDateBR,
  formatTime24h,
  toDateKeyInTimezone,
  zonedDateTimeToUtc,
} from "@/lib/timezone";
import {
  DEFAULT_ALGORITHM_WEIGHTS,
} from "@/domain/schedule-engine";
import {
  DEFAULT_READINESS_BANDS,
  DEFAULT_READINESS_WEIGHTS,
  INSUFFICIENT_DATA_MESSAGE,
} from "@/domain/readiness-engine";
import { PersistentTimerBar } from "@/components/PersistentTimerBar";
import { PerformanceClient } from "@/components/PerformanceClient";
import { SimuladosClient } from "@/components/SimuladosClient";
import { DashboardClient } from "@/components/DashboardClient";
import { AulasClient } from "@/components/AulasClient";
import { FormulasLabClient } from "@/components/FormulasLabClient";
import { DEFAULT_DAILY_STUDY_PLAN } from "@/domain/daily-guide-engine";
import { INITIAL_DISCIPLINES_SEED, VERIFIED_ANAC_SOURCES } from "@/data/anac-syllabus-seed";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { Discipline, StudyPreferences, StudySession } from "@/types/domain";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/",
}));

const USER_ID = "11111111-1111-4111-8111-111111111111";

const makeSnapshot = (): WorkspaceSnapshot => {
  const disciplines: Discipline[] = [
    {
      id: "00000000-0000-4000-8000-000000000001",
      user_id: USER_ID,
      code: "REG",
      slug: "regulamentos-de-trafego-aereo",
      name: "Regulamentos de Tráfego Aéreo",
      description: null,
      manual_priority_weight: 1.6,
      is_initial_highest_priority: true,
      books_completed: true,
      sort_order: 1,
      archived_at: null,
      created_at: "2026-12-01T00:00:00Z",
      updated_at: "2026-12-01T00:00:00Z",
    },
  ];
  const preferences: StudyPreferences = {
    user_id: USER_ID,
    daily_total_minutes: 360,
    sunday_total_minutes: 180,
    sunday_intensity: "light",
    default_start_time: "14:00:00",
    active_weekdays: [0, 1, 2, 3, 4, 5, 6],
    session_minutes: 45,
    short_break_minutes: 10,
    long_break_minutes: 15,
    long_break_every_cycles: 3,
    max_subject_share_percent: 35,
    review_intervals_days: [1, 3, 7, 14, 30],
    algorithm_weights: DEFAULT_ALGORITHM_WEIGHTS,
    readiness_weights: DEFAULT_READINESS_WEIGHTS,
    readiness_bands: DEFAULT_READINESS_BANDS,
    updated_at: "2026-12-01T00:00:00Z",
  };

  return {
    userId: USER_ID,
    email: "piloto@exemplo.com",
    profile: {
      id: USER_ID,
      full_name: "Pedro",
      goal_description: "Aprovação PP ANAC",
      exam_date: null,
      initial_horizon_days: 90,
      timezone: "America/Fortaleza",
      aero_simulados_url: null,
      target_readiness_score: 80,
      notifications_enabled: true,
      appearance_theme: "dark-aviation",
      seed_completed: true,
      created_at: "2026-12-01T00:00:00Z",
      updated_at: "2026-12-01T00:00:00Z",
    },
    preferences,
    sources: [],
    disciplines,
    modules: [],
    topics: [],
    materials: [],
    plans: [],
    activities: [],
    sessions: [],
    activeSessionEvents: [],
    fullMockExams: [],
    evaluations: [],
    creditMovements: [],
    reviews: [],
    reviewHistory: [],
    weeklyAdaptations: [],
    goals: [],
    dailyStudyPlan: DEFAULT_DAILY_STUDY_PLAN,
    lessons: [],
    questions: [],
    mockExams: [],
    questionAttempts: [],
    studyProgress: [],
  };
};

describe("Fuso horário America/Fortaleza e validações (Seção 1, 11, 17)", () => {
  it("formata DD/MM/AAAA e 24h corretamente sem deslocar o dia próximo da meia-noite", () => {
    // 2026-12-09T01:30:00Z corresponde a 2026-12-08 22:30 em America/Fortaleza (UTC-3)
    const iso = "2026-12-09T01:30:00.000Z";
    expect(toDateKeyInTimezone(iso, "America/Fortaleza")).toBe("2026-12-08");
    expect(formatDateBR(iso, "America/Fortaleza")).toBe("08/12/2026");
    expect(formatTime24h(iso, "America/Fortaleza")).toBe("22:30");

    const utc = zonedDateTimeToUtc("2026-12-08", "14:00", "America/Fortaleza");
    expect(formatTime24h(utc, "America/Fortaleza")).toBe("14:00");
  });

  it("rejeita configurações inválidas (pesos != 100%, horário > 24h, dias duplicados)", () => {
    const base = {
      full_name: "Pedro",
      goal_description: "Prova PP ANAC",
      exam_date: null,
      timezone: "America/Fortaleza",
      aero_simulados_url: "",
      target_readiness_score: 80,
      notifications_enabled: true,
      daily_total_minutes: 360,
      sunday_total_minutes: 180,
      sunday_intensity: "light" as const,
      default_start_time: "14:00",
      active_weekdays: [1, 2, 3, 4, 5, 6, 0],
      session_minutes: 45,
      short_break_minutes: 10,
      long_break_minutes: 15,
      long_break_every_cycles: 3,
      max_subject_share_percent: 35,
      review_intervals_days: [1, 3, 7, 14, 30],
      algorithm_weights: DEFAULT_ALGORITHM_WEIGHTS,
      readiness_weights: DEFAULT_READINESS_WEIGHTS,
    };

    expect(settingsUpdateSchema.safeParse(base).success).toBe(true);

    // Soma de pesos diferente de 100
    expect(
      settingsUpdateSchema.safeParse({
        ...base,
        algorithm_weights: { ...DEFAULT_ALGORITHM_WEIGHTS, insufficient_performance: 50 },
      }).success
    ).toBe(false);

    // Início às 20:00 + 6h ultrapassa 24:00
    expect(
      settingsUpdateSchema.safeParse({
        ...base,
        default_start_time: "20:00",
      }).success
    ).toBe(false);

    // Dias duplicados
    expect(
      settingsUpdateSchema.safeParse({
        ...base,
        active_weekdays: [1, 1, 2],
      }).success
    ).toBe(false);
  });

  it("valida links de vídeo e bloqueia arquivo acima do limite na biblioteca", () => {
    expect(
      materialInputSchema.safeParse({
        title: "Aula VFR",
        material_type: "video_link",
        url: "",
      }).success
    ).toBe(false);

    expect(
      materialInputSchema.safeParse({
        title: "Apostila PDF",
        material_type: "pdf",
        file_size_bytes: 30 * 1024 * 1024,
        file_mime_type: "application/pdf",
      }).success
    ).toBe(false);
  });
});

describe("Componentes de UI com dados reais e estados vazios (20.7)", () => {
  it("renderiza PersistentTimerBar restaurado e exibe botões funcionais de Pausa/Finalizar/Reiniciar/Cancelar", () => {
    const snap = makeSnapshot();
    const openSession: StudySession = {
      id: "s1",
      user_id: USER_ID,
      activity_id: null,
      discipline_id: snap.disciplines[0].id,
      topic_id: null,
      session_type: "theory_study",
      is_break: false,
      status: "running",
      started_at: new Date(Date.now() - 60_000).toISOString(),
      last_resumed_at: new Date(Date.now() - 60_000).toISOString(),
      ended_at: null,
      accumulated_effective_seconds: 0,
      accumulated_pause_seconds: 0,
      planned_seconds: 2700,
      manual_adjustment_seconds: 0,
      notes: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    render(
      <PersistentTimerBar
        openSession={openSession}
        openSessionEvents={[]}
        preferences={snap.preferences}
        disciplines={snap.disciplines}
        nextActivity={null}
      />
    );

    expect(screen.getByText("Regulamentos de Tráfego Aéreo")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pausar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Finalizar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Reiniciar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Cancelar/i })).toBeInTheDocument();
  });

  it("exibe estados vazios honestos e mensagem de dados insuficientes na página de Desempenho", () => {
    const snap = makeSnapshot();
    render(<PerformanceClient snapshot={snap} />);

    expect(screen.getAllByText(INSUFFICIENT_DATA_MESSAGE).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Sem avaliações datadas no período/i)
    ).toBeInTheDocument();
  });

  it("renderiza DashboardClient e SimuladosClient com estado inicial vazio sem dados fictícios", () => {
    const snap = makeSnapshot();
    render(<DashboardClient snapshot={snap} />);
    expect(screen.getByText(/Painel Operacional do Dia/i)).toBeInTheDocument();
    expect(screen.getByText(/Nenhuma atividade gerada para hoje/i)).toBeInTheDocument();

    render(<SimuladosClient snapshot={snap} />);
    expect(screen.getByText(/Simulados Diários PPA/i)).toBeInTheDocument();
    expect(screen.getByText(/Aero Simulados — Registro Manual & Créditos/i)).toBeInTheDocument();
    expect(screen.getByText(/Nenhuma avaliação recente registrada/i)).toBeInTheDocument();

    render(<AulasClient snapshot={snap} />);
    expect(screen.getByText(/Aulas Estruturadas & Fórmulas PPA\/ANAC/i)).toBeInTheDocument();

    render(<FormulasLabClient />);
    expect(screen.getByText(/Laboratório Interativo de Fórmulas e Procedimentos/i)).toBeInTheDocument();
  });

  it("valida integridade da grade curricular ANAC PPA sem módulos/assuntos duplicados e com fontes válidas", () => {
    const sourceKeys = new Set(VERIFIED_ANAC_SOURCES.map((s) => s.key));
    expect(INITIAL_DISCIPLINES_SEED).toHaveLength(5);

    const discSlugs = new Set<string>();
    let totalModules = 0;
    let totalTopics = 0;

    for (const disc of INITIAL_DISCIPLINES_SEED) {
      expect(discSlugs.has(disc.slug)).toBe(false);
      discSlugs.add(disc.slug);

      const modTitles = new Set<string>();
      const topicTitles = new Set<string>();

      for (const mod of disc.modules) {
        expect(sourceKeys.has(mod.source_key)).toBe(true);
        const mNorm = mod.title.trim().toLowerCase().replace(/\s+/g, " ");
        expect(modTitles.has(mNorm)).toBe(false);
        modTitles.add(mNorm);
        totalModules += 1;

        for (const top of mod.topics) {
          const tNorm = top.title.trim().toLowerCase().replace(/\s+/g, " ");
          expect(topicTitles.has(tNorm)).toBe(false);
          topicTitles.add(tNorm);
          totalTopics += 1;

          for (const sub of top.subtopics ?? []) {
            const sNorm = sub.trim().toLowerCase().replace(/\s+/g, " ");
            expect(topicTitles.has(sNorm)).toBe(false);
            topicTitles.add(sNorm);
          }
        }
      }
    }

    expect(totalModules).toBeGreaterThanOrEqual(31);
    expect(totalTopics).toBeGreaterThanOrEqual(180);
  });
});
