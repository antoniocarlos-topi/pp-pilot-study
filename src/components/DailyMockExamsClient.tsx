"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import {
  getMockExamReviewAction,
  startDailyMockExamAction,
  submitDailyMockExamAction,
} from "@/app/actions/lessons-exams-actions";
import { computeWeakTopics, getDailyMissionStatus } from "@/domain/daily-guide-engine";
import { formatDateBR, toDateKeyInTimezone } from "@/lib/timezone";
import { Badge, Card, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type {
  DisciplineCode,
  MockExam,
  MockExamDifficultyFilter,
  MockExamQuestionItem,
  MockExamReviewPayload,
  MockExamType,
  QuestionOptionKey,
} from "@/types/domain";

const EXAM_TYPE_LABELS: Record<MockExamType, string> = {
  daily_subject: "Simulado Diário da Matéria",
  saturday_mixed: "Simulado Misto (5 Matérias)",
  sunday_recovery: "Simulado Curto / Recuperação",
  topic_practice: "Prática por Assunto",
  custom: "Simulado Personalizado",
};

const DIFF_LABELS: Record<MockExamDifficultyFilter, string> = {
  all: "Misto (Fácil / Médio / Difícil)",
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
};

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function DailyMockExamsClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), tz);

  const mission = useMemo(
    () =>
      getDailyMissionStatus({
        dateKey: todayKey,
        timezone: tz,
        planRows: snapshot.dailyStudyPlan,
        mockExams: snapshot.mockExams,
      }),
    [todayKey, tz, snapshot.dailyStudyPlan, snapshot.mockExams]
  );

  const weakTopics = useMemo(
    () => computeWeakTopics(snapshot.studyProgress, snapshot.questionAttempts),
    [snapshot.studyProgress, snapshot.questionAttempts]
  );

  const [examMode, setExamMode] = useState<MockExamType>(() => {
    if (typeof window !== "undefined") {
      const mat = new URLSearchParams(window.location.search)
        .get("materia")
        ?.toUpperCase() as DisciplineCode | undefined;
      if (mat && ["REG", "MET", "NAV", "TV", "CTA"].includes(mat)) return "daily_subject";
    }
    return mission.expectedExamType;
  });
  const [subjectCode, setSubjectCode] = useState<DisciplineCode>(() => {
    if (typeof window !== "undefined") {
      const mat = new URLSearchParams(window.location.search)
        .get("materia")
        ?.toUpperCase() as DisciplineCode | undefined;
      if (mat && ["REG", "MET", "NAV", "TV", "CTA"].includes(mat)) return mat;
    }
    return mission.rule.subject_code ?? "REG";
  });
  const [topicSlug, setTopicSlug] = useState("");
  const [questionCountPreset, setQuestionCountPreset] = useState<string>(
    String(mission.rule.recommended_question_count)
  );
  const [customCount, setCustomCount] = useState("15");
  const [difficulty, setDifficulty] = useState<MockExamDifficultyFilter>("all");

  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);

  // Estado do simulado ativo
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<MockExamQuestionItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuestionOptionKey>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [questionTimes, setQuestionTimes] = useState<Record<string, number>>({});
  const [lastSwitchElapsed, setLastSwitchElapsed] = useState<number>(0);

  // Estado da revisão / gabarito após conclusão
  const [reviewPayload, setReviewPayload] = useState<MockExamReviewPayload | null>(null);

  useEffect(() => {
    if (!activeExam) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExam]);

  const effectiveCount =
    questionCountPreset === "custom"
      ? Math.max(1, Math.min(60, Number(customCount) || 10))
      : Number(questionCountPreset) || 10;

  const subjectTopics = useMemo(
    () =>
      snapshot.lessons
        .filter((l) => l.subject_code === subjectCode)
        .sort((a, b) => a.order_index - b.order_index),
    [snapshot.lessons, subjectCode]
  );

  function recordCurrentQuestionTime(prevQuestionId?: string) {
    if (!prevQuestionId) return;
    const delta = Math.max(0, elapsedSeconds - lastSwitchElapsed);
    setQuestionTimes((prev) => ({
      ...prev,
      [prevQuestionId]: (prev[prevQuestionId] ?? 0) + delta,
    }));
    setLastSwitchElapsed(elapsedSeconds);
  }

  async function launchExam(opts: {
    subject: DisciplineCode | null;
    type: MockExamType;
    count: number;
    diff: MockExamDifficultyFilter;
    topic?: string | null;
  }) {
    setBusy(true);
    setFeedback(null);
    setReviewPayload(null);

    const res = await startDailyMockExamAction({
      subjectCode: opts.subject,
      examType: opts.type,
      questionCount: opts.count,
      difficulty: opts.diff,
      topicSlug: opts.topic ?? null,
      examDateKey: todayKey,
    });

    setBusy(false);
    if (!res.ok || !res.data) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao iniciar simulado." });
      return;
    }

    setActiveExam(res.data.exam);
    setActiveQuestions(res.data.questions);
    setCurrentIdx(0);
    setAnswers({});
    setElapsedSeconds(0);
    setQuestionTimes({});
    setLastSwitchElapsed(0);
  }

  async function handleStartConfigured(e: React.FormEvent) {
    e.preventDefault();
    const subj =
      examMode === "saturday_mixed" || examMode === "sunday_recovery" ? null : subjectCode;
    await launchExam({
      subject: subj,
      type: examMode,
      count: effectiveCount,
      diff: difficulty,
      topic: examMode === "topic_practice" ? topicSlug || null : null,
    });
  }

  async function handleFinishExam() {
    if (!activeExam) return;
    const currentQ = activeQuestions[currentIdx];
    const lastDelta = currentQ ? Math.max(0, elapsedSeconds - lastSwitchElapsed) : 0;

    const payloadAnswers = Object.entries(answers).map(([qId, opt]) => ({
      question_id: qId,
      selected_option: opt,
      elapsed_seconds:
        (questionTimes[qId] ?? 0) + (currentQ?.question_id === qId ? lastDelta : 0),
    }));

    setBusy(true);
    setFeedback(null);
    const res = await submitDailyMockExamAction({
      mockExamId: activeExam.id,
      answers: payloadAnswers,
      durationSeconds: Math.max(1, elapsedSeconds),
    });
    setBusy(false);

    if (!res.ok || !res.data) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao corrigir simulado." });
      return;
    }

    setActiveExam(null);
    setActiveQuestions([]);
    setReviewPayload(res.data);
    setFeedback({
      kind: "success",
      message: `Simulado corrigido no servidor! Nota: ${Number(res.data.exam.score).toFixed(1)}% (${res.data.exam.correct_count}/${res.data.exam.question_count}).`,
    });
  }

  async function handleOpenPastReview(examId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await getMockExamReviewAction(examId);
    setBusy(false);
    if (!res.ok || !res.data) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao carregar gabarito." });
    } else {
      setReviewPayload(res.data);
    }
  }

  const completedExams = useMemo(
    () => snapshot.mockExams.filter((m) => m.status === "completed"),
    [snapshot.mockExams]
  );

  // TELA DO SIMULADO EM ANDAMENTO
  if (activeExam && activeQuestions.length > 0) {
    const q = activeQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const opts: Array<{ key: QuestionOptionKey; text: string }> = [
      { key: "A", text: q.option_a },
      { key: "B", text: q.option_b },
      { key: "C", text: q.option_c },
      { key: "D", text: q.option_d },
    ];

    return (
      <Card className="space-y-5 border-cyan-500/40">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">{EXAM_TYPE_LABELS[activeExam.exam_type]}</Badge>
              {activeExam.subject_code && <Badge tone="cyan">{activeExam.subject_code}</Badge>}
              {q.is_review_repeat && (
                <Badge tone="amber">Revisão de questão antiga (Seção 8)</Badge>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white mt-1.5">
              Questão {currentIdx + 1} de {activeQuestions.length} • {q.subject_code}
            </h2>
            <p className="text-xs text-slate-400">
              Assunto: {q.topic_title} • Dificuldade: {q.difficulty}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-1.5 text-xs font-mono text-cyan-300 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {formatClock(elapsedSeconds)}
            </div>
            <span className="text-xs text-slate-300">
              {answeredCount}/{activeQuestions.length} respondidas
            </span>
          </div>
        </div>

        {/* Navegação rápida entre questões */}
        <div className="flex flex-wrap gap-1.5">
          {activeQuestions.map((item, idx) => {
            const isCurr = idx === currentIdx;
            const isAns = Boolean(answers[item.question_id]);
            return (
              <button
                key={item.question_id}
                type="button"
                onClick={() => {
                  recordCurrentQuestionTime(q.question_id);
                  setCurrentIdx(idx);
                }}
                className={`h-7 min-w-[28px] rounded px-2 text-xs font-mono border ${
                  isCurr
                    ? "border-cyan-400 bg-cyan-500/25 text-white font-bold"
                    : isAns
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                    : "border-slate-800 bg-[#080e1b] text-slate-400"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Enunciado e alternativas */}
        <div className="rounded-xl border border-slate-800 bg-[#080e1b] p-4 sm:p-5 space-y-4">
          <p className="text-sm text-white leading-relaxed">{q.statement}</p>

          <div className="space-y-2">
            {opts.map((o) => {
              const chosen = answers[q.question_id] === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [q.question_id]: o.key,
                    }))
                  }
                  className={`w-full text-left rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm flex items-start gap-2.5 transition-colors ${
                    chosen
                      ? "border-cyan-400 bg-cyan-500/20 text-white"
                      : "border-slate-800 bg-[#0c1322] text-slate-200 hover:border-slate-700"
                  }`}
                >
                  <span className="font-mono font-bold shrink-0">{o.key})</span>
                  <span>{o.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                recordCurrentQuestionTime(q.question_id);
                setCurrentIdx((i) => Math.max(0, i - 1));
              }}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={currentIdx >= activeQuestions.length - 1}
              onClick={() => {
                recordCurrentQuestionTime(q.question_id);
                setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1));
              }}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
            >
              Próxima
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveExam(null);
                setActiveQuestions([]);
              }}
              className="rounded-lg border border-rose-500/40 px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10"
            >
              Sair sem finalizar
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleFinishExam()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {busy
                ? "Corrigindo no servidor..."
                : `Finalizar e Corrigir (${answeredCount}/${activeQuestions.length})`}
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho e Missão Obrigatória do Dia */}
      <Card className="border-cyan-500/30 bg-gradient-to-br from-[#0c1322] to-[#081020] space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="cyan">{mission.rule.weekday_label} • Método Guia PPA</Badge>
              {mission.matchingExamCompleted ? (
                <Badge tone="green">Simulado diário concluído hoje</Badge>
              ) : (
                <Badge tone="amber">Simulado diário pendente hoje</Badge>
              )}
            </div>
            <h2 className="text-lg font-bold text-white mt-2 flex items-center gap-2">
              <Target className="h-5 w-5 text-cyan-300" />
              Simulados Diários PPA — {mission.rule.focus_title}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">{mission.rule.description}</p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              void launchExam({
                subject: mission.rule.subject_code,
                type: mission.expectedExamType,
                count: mission.rule.recommended_question_count,
                diff: "all",
              })
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 shrink-0"
          >
            <Play className="h-4 w-4" />
            Iniciar Simulado de Hoje ({mission.rule.recommended_question_count}q)
          </button>
        </div>
      </Card>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Revisão / Gabarito Comentado após Simulado */}
      {reviewPayload && (
        <Card className="space-y-4 border-emerald-500/30">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={Number(reviewPayload.exam.score) >= 70 ? "green" : "amber"}>
                  Nota: {Number(reviewPayload.exam.score).toFixed(1)}%
                </Badge>
                <Badge tone="blue">
                  {reviewPayload.exam.correct_count} acertos / {reviewPayload.exam.wrong_count} erros
                </Badge>
                <Badge tone="neutral">Tempo: {formatClock(reviewPayload.exam.duration_seconds)}</Badge>
              </div>
              <h3 className="text-base font-bold text-white mt-2 flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-300" />
                Gabarito Comentado &amp; Explicação de Todas as Alternativas
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setReviewPayload(null)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              Fechar revisão
            </button>
          </div>

          {reviewPayload.flagged_review_topics && reviewPayload.flagged_review_topics.length > 0 && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" />
                Revisão automática gerada para amanhã nos assuntos com erro:
              </div>
              <p>{reviewPayload.flagged_review_topics.join(" • ")}</p>
            </div>
          )}

          <div className="space-y-3">
            {reviewPayload.items.map((item) => (
              <div
                key={item.question_id}
                className={`rounded-xl border p-4 space-y-2.5 text-xs ${
                  item.is_correct
                    ? "border-emerald-500/30 bg-[#081218]"
                    : "border-rose-500/30 bg-[#140a12]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">Questão {item.order_index}</span>
                    <Badge tone="blue">{item.subject_code}</Badge>
                    <span className="text-slate-300">{item.topic_title}</span>
                    {item.is_review_repeat && <Badge tone="amber">Revisão repetida</Badge>}
                  </div>
                  {item.is_correct ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Acertou ({item.correct_option})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-bold text-rose-300">
                      <XCircle className="h-4 w-4" /> Marcou {item.selected_option ?? "—"} • Gabarito: {item.correct_option}
                    </span>
                  )}
                </div>

                <p className="text-slate-100 text-xs sm:text-sm">{item.statement}</p>
                <p className="text-slate-200 bg-slate-900/70 rounded p-2.5">
                  <strong className="text-cyan-300">Explicação geral:</strong> {item.explanation}
                </p>

                {item.step_by_step_solution && (
                  <div className="rounded border border-cyan-500/30 bg-cyan-950/20 p-2.5 font-mono text-[11px] text-cyan-100 space-y-1">
                    <div><strong>Fórmula:</strong> {item.step_by_step_solution.formula}</div>
                    <div><strong>Unidades:</strong> {item.step_by_step_solution.units}</div>
                    <div><strong>Substituição:</strong> {item.step_by_step_solution.substitution}</div>
                    <div><strong>Resultado:</strong> {item.step_by_step_solution.result}</div>
                    <div><strong>Conferência:</strong> {item.step_by_step_solution.verification}</div>
                  </div>
                )}

                <div className="space-y-1 pt-1">
                  {(["A", "B", "C", "D"] as QuestionOptionKey[]).map((optKey) => {
                    const optText =
                      optKey === "A"
                        ? item.option_a
                        : optKey === "B"
                        ? item.option_b
                        : optKey === "C"
                        ? item.option_c
                        : item.option_d;
                    return (
                      <div
                        key={optKey}
                        className={`rounded px-2.5 py-1.5 text-[11px] ${
                          optKey === item.correct_option
                            ? "bg-emerald-500/15 text-emerald-200 border border-emerald-500/30"
                            : optKey === item.selected_option
                            ? "bg-rose-500/15 text-rose-200 border border-rose-500/30"
                            : "bg-slate-900/40 text-slate-400"
                        }`}
                      >
                        <strong>{optKey}) {optText}:</strong>{" "}
                        {item.option_explanations?.[optKey] ?? "—"}
                      </div>
                    );
                  })}
                </div>

                <div className="pt-1">
                  <Link
                    href={`/aulas?materia=${item.subject_code}&aula=${item.topic_slug}`}
                    className="inline-flex items-center gap-1 text-[11px] text-cyan-300 hover:underline"
                  >
                    Revisar aula deste assunto →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Gerador Personalizado + Tópicos com Maior Taxa de Erro */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            Configurar Simulado Diário (5, 10, 20 ou Personalizado)
          </h3>

          <form onSubmit={handleStartConfigured} className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-slate-300">Modalidade do simulado</span>
              <select
                value={examMode}
                onChange={(e) => setExamMode(e.target.value as MockExamType)}
                className="w-full rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-2 text-white"
              >
                <option value="daily_subject">Simulado da Matéria do Dia</option>
                <option value="saturday_mixed">Simulado Misto das 5 Matérias (Sábado)</option>
                <option value="sunday_recovery">Simulado de Recuperação (Foco nos Erros — Domingo)</option>
                <option value="topic_practice">Treino por Assunto Específico</option>
                <option value="custom">Personalizado por Matéria</option>
              </select>
            </label>

            {examMode !== "saturday_mixed" && examMode !== "sunday_recovery" && (
              <label className="block space-y-1">
                <span className="text-slate-300">Matéria</span>
                <select
                  value={subjectCode}
                  onChange={(e) => {
                    setSubjectCode(e.target.value as DisciplineCode);
                    setTopicSlug("");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-2 text-white"
                >
                  <option value="REG">REG — Regulamentos de Tráfego Aéreo</option>
                  <option value="MET">MET — Meteorologia Aeronáutica</option>
                  <option value="NAV">NAV — Navegação Aérea</option>
                  <option value="TV">TV — Teoria de Voo</option>
                  <option value="CTA">CTA — Conhecimentos Técnicos de Aeronaves</option>
                </select>
              </label>
            )}

            {examMode === "topic_practice" && (
              <label className="block space-y-1">
                <span className="text-slate-300">Assunto da matéria</span>
                <select
                  value={topicSlug}
                  onChange={(e) => setTopicSlug(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-2 text-white"
                >
                  <option value="">Todos os assuntos de {subjectCode}</option>
                  {subjectTopics.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.topic_title}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <span className="text-slate-300 block">Quantidade de questões</span>
                <div className="flex flex-wrap gap-1.5">
                  {["5", "10", "20", "custom"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuestionCountPreset(opt)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                        questionCountPreset === opt
                          ? "border-cyan-400 bg-cyan-500/20 text-white"
                          : "border-slate-700 bg-[#080e1b] text-slate-300"
                      }`}
                    >
                      {opt === "custom" ? "Personalizado" : `${opt}q`}
                    </button>
                  ))}
                </div>
                {questionCountPreset === "custom" && (
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={customCount}
                    onChange={(e) => setCustomCount(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-1.5 text-white font-mono"
                    placeholder="Ex: 15"
                  />
                )}
              </div>

              <label className="block space-y-1">
                <span className="text-slate-300">Nível de dificuldade</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as MockExamDifficultyFilter)}
                  className="w-full rounded-lg border border-slate-700 bg-[#080e1b] px-3 py-2 text-white"
                >
                  {Object.entries(DIFF_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <p className="text-[11px] text-slate-400">
              Regra do método: até 30% das questões podem incluir questões antigas (especialmente erradas) para fixação. O gabarito fica protegido no servidor até a finalização.
            </p>

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {busy ? "Sorteando questões no servidor..." : `Iniciar Simulado (${effectiveCount} questões)`}
            </button>
          </form>
        </Card>

        {/* Assuntos com Maior Taxa de Erro + Histórico de Simulados */}
        <div className="lg:col-span-6 space-y-5">
          <Card className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              Revisão Automática: Assuntos com Maior Taxa de Erro
            </h3>
            {weakTopics.length === 0 ? (
              <p className="text-xs text-slate-400">
                Responda exercícios nas aulas ou realize um simulado diário para mapear automaticamente os assuntos com maior taxa de erro.
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {weakTopics.slice(0, 6).map((wt) => (
                  <div
                    key={`${wt.subject_code}::${wt.topic_slug}`}
                    className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Badge tone="blue">{wt.subject_code}</Badge>
                        <span className="font-semibold text-slate-100">{wt.topic_title}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Domínio: {wt.masteryLevel.toFixed(0)}% • {wt.correct_count}/{wt.attempts_count} acertos ({wt.wrong_count} erro(s))
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void launchExam({
                          subject: wt.subject_code,
                          type: "topic_practice",
                          count: 5,
                          diff: "all",
                          topic: wt.topic_slug,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
                    >
                      <RotateCcw className="h-3 w-3" /> Treinar 5q
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-bold text-white">Histórico de Simulados Diários</h3>
            {completedExams.length === 0 ? (
              <p className="text-xs text-slate-400">
                Nenhum simulado diário PPA finalizado ainda.
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {completedExams.slice(0, 10).map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <Badge tone={Number(ex.score) >= 70 ? "green" : "amber"}>
                          {Number(ex.score).toFixed(0)}%
                        </Badge>
                        <span className="font-semibold text-slate-100">
                          {ex.subject_code ?? "Misto"} • {EXAM_TYPE_LABELS[ex.exam_type]}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {formatDateBR(ex.exam_date, tz)} • {ex.correct_count}/{ex.question_count} acertos •{" "}
                        {formatClock(ex.duration_seconds)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleOpenPastReview(ex.id)}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-800"
                    >
                      <Eye className="h-3 w-3" /> Ver gabarito
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
