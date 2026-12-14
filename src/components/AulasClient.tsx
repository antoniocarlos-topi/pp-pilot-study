"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  GraduationCap,
  HelpCircle,
  Search,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import {
  markLessonStudiedAction,
  submitLessonQuestionAttemptAction,
} from "@/app/actions/lessons-exams-actions";
import { getDailyPlanForDate } from "@/domain/daily-guide-engine";
import { toDateKeyInTimezone } from "@/lib/timezone";
import { AviationDiagram } from "@/components/AviationDiagrams";
import { FormulasLabClient } from "@/components/FormulasLabClient";
import { Badge, Card, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type {
  DisciplineCode,
  Lesson,
  QuestionAttemptFeedback,
  QuestionOptionKey,
  QuestionPublic,
} from "@/types/domain";

const SUBJECT_TABS: Array<{ code: DisciplineCode; label: string }> = [
  { code: "REG", label: "REG • Regulamentos" },
  { code: "MET", label: "MET • Meteorologia" },
  { code: "NAV", label: "NAV • Navegação" },
  { code: "TV", label: "TV • Teoria de Voo" },
  { code: "CTA", label: "CTA • Conhec. Técnicos" },
];

const DIFF_LABELS: Record<Lesson["difficulty"], { label: string; tone: "green" | "amber" | "red" }> = {
  easy: { label: "Fácil", tone: "green" },
  medium: { label: "Médio", tone: "amber" },
  hard: { label: "Difícil", tone: "red" },
};

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[11px] text-cyan-200"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

function LessonContentMarkdown({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n");
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-slate-200">
      {lines.map((raw, idx) => {
        const line = raw.trimEnd();
        if (!line.trim()) return <div key={idx} className="h-1" />;
        if (line.startsWith("### ")) {
          return (
            <h3 key={idx} className="text-sm font-bold text-cyan-200 pt-2 border-t border-slate-800/70 first:border-t-0 first:pt-0">
              {line.slice(4)}
            </h3>
          );
        }
        if (line.startsWith("- ") || line.startsWith("* ")) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-2 text-xs sm:text-sm">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />
              <span>{renderInlineMarkdown(line.slice(2))}</span>
            </div>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <p key={idx} className="pl-2 text-xs sm:text-sm">
              {renderInlineMarkdown(line)}
            </p>
          );
        }
        if (line.startsWith("$$") && line.endsWith("$$")) {
          return (
            <div
              key={idx}
              className="rounded-lg bg-slate-900/90 border border-slate-800 px-3 py-2 font-mono text-xs text-amber-200"
            >
              {line.slice(2, -2)}
            </div>
          );
        }
        return (
          <p key={idx} className="text-xs sm:text-sm">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}

function LessonExerciseItem({
  question,
  index,
  lessonId,
}: {
  question: QuestionPublic;
  index: number;
  lessonId: string;
}) {
  const [selected, setSelected] = useState<QuestionOptionKey | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<QuestionAttemptFeedback | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startedAt] = useState(() => Date.now());

  async function handleSubmit() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const res = await submitLessonQuestionAttemptAction({
      questionId: question.id,
      selectedOption: selected,
      elapsedSeconds,
      lessonId,
    });
    setBusy(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? "Erro ao corrigir exercício.");
    } else {
      setFeedback(res.data);
    }
  }

  const options: Array<{ key: QuestionOptionKey; text: string }> = [
    { key: "A", text: question.option_a },
    { key: "B", text: question.option_b },
    { key: "C", text: question.option_c },
    { key: "D", text: question.option_d },
  ];

  const diffBadge = DIFF_LABELS[question.difficulty];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#080e1b] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-cyan-300">
          Exercício {index + 1} • {question.topic_title}
        </span>
        <div className="flex items-center gap-1.5">
          {question.is_calculation && <Badge tone="cyan">Cálculo</Badge>}
          <Badge tone={diffBadge.tone}>{diffBadge.label}</Badge>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{question.statement}</p>

      <div className="space-y-1.5">
        {options.map((opt) => {
          const isChosen = selected === opt.key;
          const isRight = feedback?.correct_option === opt.key;
          const isWrongChosen = feedback && isChosen && !feedback.is_correct;

          let style = "border-slate-800 bg-[#0c1322] text-slate-200 hover:border-slate-700";
          if (feedback) {
            if (isRight) style = "border-emerald-500/60 bg-emerald-500/15 text-emerald-100";
            else if (isWrongChosen) style = "border-rose-500/60 bg-rose-500/15 text-rose-100";
          } else if (isChosen) {
            style = "border-cyan-400 bg-cyan-500/15 text-white";
          }

          return (
            <button
              key={opt.key}
              type="button"
              disabled={Boolean(feedback) || busy}
              onClick={() => setSelected(opt.key)}
              className={`w-full text-left rounded-lg border px-3 py-2 text-xs flex items-start gap-2.5 transition-colors ${style}`}
            >
              <span className="font-mono font-bold shrink-0">{opt.key})</span>
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs text-rose-300">{error}</p>}

      {!feedback ? (
        <button
          type="button"
          disabled={!selected || busy}
          onClick={handleSubmit}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {busy ? "Validando no servidor..." : "Responder e conferir gabarito"}
        </button>
      ) : (
        <div className="rounded-lg border border-slate-700 bg-[#0c1322] p-3.5 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold">
            {feedback.is_correct ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Resposta correta! Gabarito: {feedback.correct_option}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <XCircle className="h-4 w-4" /> Você marcou {feedback.selected_option}. Gabarito: {feedback.correct_option}
              </span>
            )}
          </div>
          <p className="text-slate-200">{feedback.explanation}</p>

          {feedback.step_by_step_solution && (
            <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/20 p-2.5 space-y-1 font-mono text-[11px] text-cyan-100">
              <div><strong>Fórmula:</strong> {feedback.step_by_step_solution.formula}</div>
              <div><strong>Unidades:</strong> {feedback.step_by_step_solution.units}</div>
              <div><strong>Substituição:</strong> {feedback.step_by_step_solution.substitution}</div>
              <div><strong>Resultado:</strong> {feedback.step_by_step_solution.result}</div>
              <div><strong>Conferência:</strong> {feedback.step_by_step_solution.verification}</div>
            </div>
          )}

          <div className="space-y-1 pt-1 border-t border-slate-800">
            <p className="font-semibold text-slate-300">Explicação de cada alternativa:</p>
            {(["A", "B", "C", "D"] as QuestionOptionKey[]).map((k) => (
              <p
                key={k}
                className={`text-[11px] ${
                  k === feedback.correct_option ? "text-emerald-300" : "text-slate-400"
                }`}
              >
                <strong>{k}:</strong> {feedback.option_explanations?.[k] ?? "—"}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AulasClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = toDateKeyInTimezone(new Date(), tz);
  const todayPlan = useMemo(
    () => getDailyPlanForDate(todayKey, tz, snapshot.dailyStudyPlan),
    [todayKey, tz, snapshot.dailyStudyPlan]
  );

  const [mainTab, setMainTab] = useState<"lessons" | "formulas">(() => {
    if (typeof window === "undefined") return "lessons";
    return new URLSearchParams(window.location.search).get("aba") === "formulas"
      ? "formulas"
      : "lessons";
  });
  const [selectedSubject, setSelectedSubject] = useState<DisciplineCode>(() => {
    if (typeof window !== "undefined") {
      const mat = new URLSearchParams(window.location.search)
        .get("materia")
        ?.toUpperCase() as DisciplineCode | undefined;
      if (mat && ["REG", "MET", "NAV", "TV", "CTA"].includes(mat)) return mat;
    }
    return todayPlan.subject_code ?? "REG";
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLessonSlug, setSelectedLessonSlug] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("aula") ?? "";
  });
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const studyProgressList = snapshot.studyProgress;
  const progressBySlug = useMemo(() => {
    const map = new Map<string, (typeof studyProgressList)[number]>();
    for (const sp of studyProgressList) {
      map.set(sp.topic_slug, sp);
    }
    return map;
  }, [studyProgressList]);

  const subjectLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.lessons
      .filter((l) => l.subject_code === selectedSubject)
      .filter(
        (l) =>
          !q ||
          l.topic_title.toLowerCase().includes(q) ||
          l.module_title.toLowerCase().includes(q) ||
          l.summary.toLowerCase().includes(q)
      )
      .sort((a, b) => a.order_index - b.order_index);
  }, [snapshot.lessons, selectedSubject, searchQuery]);

  const activeLesson = useMemo(() => {
    if (selectedLessonSlug) {
      const exact = subjectLessons.find((l) => l.slug === selectedLessonSlug);
      if (exact) return exact;
    }
    return subjectLessons[0] ?? null;
  }, [subjectLessons, selectedLessonSlug]);

  const lessonQuestions = useMemo(() => {
    if (!activeLesson) return [];
    return snapshot.questions.filter(
      (q) => q.lesson_id === activeLesson.id || q.topic_slug === activeLesson.slug
    );
  }, [snapshot.questions, activeLesson]);

  async function handleMarkStudied(lessonId: string) {
    setBusy(true);
    setFeedback(null);
    const res = await markLessonStudiedAction(lessonId);
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao salvar progresso." });
    } else {
      setFeedback({ kind: "success", message: "Aula marcada como estudada no seu histórico!" });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-cyan-300" />
            Aulas Estruturadas &amp; Fórmulas PPA/ANAC
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Explicação teórica, diagramas, exemplos resolvidos passo a passo, exercícios do assunto e laboratório CR-3 / E6-B conforme a IS 00-003H.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMainTab("lessons")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold border ${
              mainTab === "lessons"
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-[#0c1322] border-slate-700 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Aulas por Matéria ({snapshot.lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setMainTab("formulas")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold border ${
              mainTab === "formulas"
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-[#0c1322] border-slate-700 text-slate-300 hover:bg-slate-800"
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Laboratório de Fórmulas (Seção 7)
          </button>
        </div>
      </div>

      {/* Aviso de escopo (Seção 10) */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-2.5 text-[11px] sm:text-xs text-amber-200/90 flex items-start gap-2">
        <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
        <span>
          <strong>Fonte curricular:</strong> ANAC IS 00-003 Revisão H (vigência 01/03/2025). Conteúdos marcados como <em>Complemento didático</em> ampliam a base técnica sem garantia de cobrança literal. <strong>Não usar como manual operacional de voo.</strong>
        </span>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {mainTab === "formulas" ? (
        <FormulasLabClient />
      ) : (
        <div className="space-y-4">
          {/* Filtro por Matéria */}
          <div className="flex flex-wrap items-center gap-2">
            {SUBJECT_TABS.map((s) => {
              const active = selectedSubject === s.code;
              const isToday = todayPlan.subject_code === s.code;
              return (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(s.code);
                    setSelectedLessonSlug("");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-blue-600/25 border-blue-500/50 text-cyan-200"
                      : "bg-[#0c1322] border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span>{s.label}</span>
                  {isToday && (
                    <span className="rounded bg-emerald-500/20 border border-emerald-500/40 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      Hoje
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {snapshot.lessons.length === 0 ? (
            <EmptyState
              title="Nenhuma aula carregada"
              description="Verifique se as migrations do catálogo de aulas foram aplicadas no Supabase."
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Lista lateral de aulas */}
              <div className="lg:col-span-4 space-y-3">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filtrar assunto ou módulo..."
                    className="w-full rounded-lg border border-slate-800 bg-[#0c1322] pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500"
                  />
                </div>

                <div className="space-y-2">
                  {subjectLessons.map((lesson) => {
                    const isSelected = activeLesson?.id === lesson.id;
                    const prog = progressBySlug.get(lesson.slug);
                    const qCount = snapshot.questions.filter(
                      (q) => q.lesson_id === lesson.id || q.topic_slug === lesson.slug
                    ).length;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setSelectedLessonSlug(lesson.slug)}
                        className={`w-full text-left rounded-xl border p-3 space-y-1.5 transition-colors ${
                          isSelected
                            ? "border-cyan-500/60 bg-blue-600/15"
                            : "border-slate-800 bg-[#0c1322] hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-cyan-300">
                            {lesson.module_title}
                          </span>
                          {prog && prog.status !== "not_started" && (
                            <Badge
                              tone={
                                prog.status === "mastered"
                                  ? "green"
                                  : prog.status === "needs_review"
                                  ? "red"
                                  : "blue"
                              }
                            >
                              {prog.status === "mastered"
                                ? "Dominado"
                                : prog.status === "needs_review"
                                ? "Revisar"
                                : "Estudado"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-white">{lesson.topic_title}</p>
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {lesson.estimated_minutes} min
                          </span>
                          <span>• {qCount} exercício(s)</span>
                          {lesson.is_calculation && (
                            <span className="text-cyan-300 font-medium">• Cálculos</span>
                          )}
                          {lesson.is_complementary && (
                            <span className="text-amber-300 font-medium">• Complemento</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conteúdo da aula selecionada */}
              <div className="lg:col-span-8 space-y-5">
                {!activeLesson ? (
                  <EmptyState
                    title="Nenhuma aula encontrada"
                    description="Tente limpar o filtro de busca ou selecionar outra matéria."
                  />
                ) : (
                  <>
                    <Card className="space-y-5">
                      <div className="space-y-2 border-b border-slate-800 pb-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="blue">{activeLesson.subject_code}</Badge>
                          <Badge tone={DIFF_LABELS[activeLesson.difficulty].tone}>
                            Nível {DIFF_LABELS[activeLesson.difficulty].label}
                          </Badge>
                          {activeLesson.is_calculation && (
                            <Badge tone="cyan">Resolução Passo a Passo</Badge>
                          )}
                          {activeLesson.is_complementary ? (
                            <Badge tone="amber">Complemento Didático (Seção 10)</Badge>
                          ) : (
                            <Badge tone="green">Objetivo Oficial ANAC</Badge>
                          )}
                        </div>
                        <h2 className="text-lg sm:text-xl font-bold text-white">
                          {activeLesson.topic_title}
                        </h2>
                        <p className="text-xs text-slate-400">
                          {activeLesson.official_reference} • Duração estimada: {activeLesson.estimated_minutes} min
                        </p>
                        <p className="text-xs sm:text-sm text-slate-200 bg-[#080e1b] border border-slate-800 rounded-lg p-3">
                          {activeLesson.summary}
                        </p>
                      </div>

                      {/* Explicação Teórica */}
                      <div className="space-y-3">
                        <LessonContentMarkdown markdown={activeLesson.content_markdown} />
                      </div>

                      {/* Diagrama SVG Didático */}
                      {activeLesson.diagram_key && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                            Diagrama Didático
                          </h3>
                          <AviationDiagram diagramKey={activeLesson.diagram_key} />
                        </div>
                      )}

                      {/* Definições-Chave */}
                      {activeLesson.definitions.length > 0 && (
                        <div className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                            Definições Essenciais
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {activeLesson.definitions.map((def) => (
                              <div
                                key={def.term}
                                className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 text-xs space-y-1"
                              >
                                <div className="font-bold text-white">{def.term}</div>
                                <div className="text-slate-300">{def.definition}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Exemplos Resolvidos Passo a Passo */}
                      {activeLesson.solved_examples.length > 0 && (
                        <div className="space-y-3">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                            Exemplos Resolvidos Passo a Passo (Seção 8)
                          </h3>
                          {activeLesson.solved_examples.map((ex, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-cyan-500/30 bg-[#080e1b] p-4 space-y-2 text-xs"
                            >
                              <div className="font-bold text-cyan-200">{ex.title}</div>
                              <p className="text-slate-200">{ex.statement}</p>
                              <div className="rounded bg-slate-900/90 border border-slate-800 p-2.5 font-mono text-[11px] space-y-1 text-slate-200">
                                <div><span className="text-amber-300">Fórmula:</span> {ex.formula}</div>
                                <div><span className="text-slate-400">Unidades:</span> {ex.units}</div>
                                <div><span className="text-cyan-300">Substituição:</span> {ex.substitution}</div>
                                <div><span className="text-emerald-300">Resultado:</span> {ex.result}</div>
                                <div><span className="text-emerald-200">Conferência:</span> {ex.verification}</div>
                              </div>
                              {ex.notes && <p className="text-[11px] text-slate-400">{ex.notes}</p>}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Resumo Final */}
                      {activeLesson.key_takeaways.length > 0 && (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" /> Resumo de Prova
                          </h3>
                          <ul className="space-y-1 text-xs text-slate-200 list-disc pl-5">
                            {activeLesson.key_takeaways.map((kt) => (
                              <li key={kt}>{kt}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleMarkStudied(activeLesson.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {busy ? "Salvando..." : "Marcar aula como estudada"}
                        </button>

                        <Link
                          href={`/simulados?materia=${activeLesson.subject_code}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
                        >
                          <Target className="h-3.5 w-3.5" />
                          Fazer Simulado Diário de {activeLesson.subject_code}
                        </Link>
                      </div>
                    </Card>

                    {/* Exercícios do Próprio Assunto */}
                    <Card className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <HelpCircle className="h-4 w-4 text-cyan-300" />
                            Exercícios do Assunto ({lessonQuestions.length})
                          </h3>
                          <p className="text-xs text-slate-400">
                            Respostas validadas no servidor Supabase com gabarito e explicação de todas as alternativas (A, B, C, D).
                          </p>
                        </div>
                      </div>

                      {lessonQuestions.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          Nenhum exercício específico vinculado a esta aula ainda.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {lessonQuestions.map((q, idx) => (
                            <LessonExerciseItem
                              key={q.id}
                              question={q}
                              index={idx}
                              lessonId={activeLesson.id}
                            />
                          ))}
                        </div>
                      )}
                    </Card>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
