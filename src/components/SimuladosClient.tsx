"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Coins, ExternalLink, Pencil, PlusCircle, Target, Trash2 } from "lucide-react";
import {
  deleteEvaluationAction,
  recordCreditMovementAction,
  recordFullMockExamAction,
  recordManualEvaluationAction,
  updateEvaluationAction,
} from "@/app/actions/evaluations-reviews-actions";
import { computeCreditBalance } from "@/domain/evaluations-engine";
import {
  formatDateTimeBR,
  formatTime24h,
  toDateKeyInTimezone,
  zonedDateTimeToUtc,
} from "@/lib/timezone";
import { Badge, Card, ConfirmModal, EmptyState, StatusBanner } from "@/components/ui/primitives";
import { DailyMockExamsClient } from "@/components/DailyMockExamsClient";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { Evaluation } from "@/types/domain";

export function SimuladosClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  // Formulário de avaliação avulsa
  const [disciplineId, setDisciplineId] = useState(snapshot.disciplines[0]?.id ?? "");
  const [topicId, setTopicId] = useState("");
  const [evalType, setEvalType] = useState<"aero_discipline_test" | "aero_topic_questions">("aero_discipline_test");
  const [totalQ, setTotalQ] = useState("20");
  const [correctQ, setCorrectQ] = useState("");
  const [wrongQ, setWrongQ] = useState("");
  const [durationMin, setDurationMin] = useState("30");
  const [creditsUsedSingle, setCreditsUsedSingle] = useState("0");
  const [difficulties, setDifficulties] = useState("");
  const [notes, setNotes] = useState("");

  // Formulário de simulado completo
  const [examTitle, setExamTitle] = useState("Simulado Completo PP — Aero Simulados");
  const [examDateLocal, setExamDateLocal] = useState(() => {
    const now = new Date();
    return `${toDateKeyInTimezone(now, tz)}T${formatTime24h(now, tz)}`;
  });
  const [examDuration, setExamDuration] = useState("150");
  const [examCreditsUsed, setExamCreditsUsed] = useState("0");
  const [sections, setSections] = useState<Record<string, { total: string; correct: string }>>(() => {
    const init: Record<string, { total: string; correct: string }> = {};
    for (const d of snapshot.disciplines) init[d.id] = { total: "20", correct: "" };
    return init;
  });

  // Créditos
  const [movType, setMovType] = useState<"credit_add" | "credit_use" | "adjustment">("credit_add");
  const [movAmount, setMovAmount] = useState("10");
  const [movDesc, setMovDesc] = useState("");

  // Edição/Exclusão de referência histórica ou avaliação
  const [editingEval, setEditingEval] = useState<Evaluation | null>(null);
  const [editPercentage, setEditPercentage] = useState("");
  const [editTotalQ, setEditTotalQ] = useState("");
  const [editCorrectQ, setEditCorrectQ] = useState("");
  const [editIsApprox, setEditIsApprox] = useState(false);
  const [editContext, setEditContext] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [deletingEvalId, setDeletingEvalId] = useState<string | null>(null);

  const currentCreditBalance = useMemo(
    () => computeCreditBalance(snapshot.creditMovements),
    [snapshot.creditMovements]
  );

  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );

  const topicsForSelectedDisc = useMemo(
    () => snapshot.topics.filter((t) => t.discipline_id === disciplineId && !t.archived_at),
    [snapshot.topics, disciplineId]
  );

  const computedPreviewPercent = useMemo(() => {
    const t = Number(totalQ);
    const c = Number(correctQ);
    if (t > 0 && correctQ !== "" && c >= 0 && c <= t) {
      return ((c / t) * 100).toFixed(1);
    }
    return null;
  }, [totalQ, correctQ]);

  async function handleSubmitEvaluation(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    const t = Number(totalQ);
    const c = Number(correctQ);
    const w = wrongQ === "" ? t - c : Number(wrongQ);

    const res = await recordManualEvaluationAction(
      {
        discipline_id: disciplineId,
        topic_id: topicId || null,
        evaluation_type: evalType,
        source_platform: "Aero Simulados",
        occurred_at: new Date().toISOString(),
        is_date_unknown: false,
        is_historical_reference: false,
        total_questions: t,
        correct_answers: c,
        wrong_answers: w,
        duration_minutes: durationMin ? Number(durationMin) : null,
        difficulties: difficulties || null,
        notes: notes || null,
      },
      Number(creditsUsedSingle) || 0
    );

    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao registrar avaliação." });
    } else {
      setCorrectQ("");
      setWrongQ("");
      setDifficulties("");
      setNotes("");
      setFeedback({
        kind: "success",
        message: "Avaliação registrada e percentual calculado automaticamente.",
      });
    }
  }

  async function handleSubmitFullExam(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    const validSections = snapshot.disciplines
      .map((d) => {
        const s = sections[d.id];
        if (!s || s.correct === "" || Number(s.total) <= 0) return null;
        return {
          discipline_id: d.id,
          total_questions: Number(s.total),
          correct_answers: Number(s.correct),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const [datePart, timePart] = examDateLocal.split("T");
    const occurredIso =
      datePart && timePart
        ? zonedDateTimeToUtc(datePart, timePart.slice(0, 5), tz).toISOString()
        : new Date().toISOString();

    const res = await recordFullMockExamAction(
      {
        exam_title: examTitle,
        occurred_at: occurredIso,
        duration_minutes: examDuration ? Number(examDuration) : null,
        sections: validSections,
      },
      Number(examCreditsUsed) || 0
    );

    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao salvar simulado completo." });
    } else {
      const resetSecs: Record<string, { total: string; correct: string }> = {};
      for (const d of snapshot.disciplines) resetSecs[d.id] = { total: "20", correct: "" };
      setSections(resetSecs);
      setExamCreditsUsed("0");
      setFeedback({
        kind: "success",
        message: "Simulado completo salvo com detalhamento por disciplina (sem dupla contagem).",
      });
    }
  }

  async function handleCreditSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await recordCreditMovementAction({
      movement_type: movType,
      amount: Number(movAmount),
      description: movDesc,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao atualizar créditos." });
    } else {
      setMovDesc("");
      setFeedback({ kind: "success", message: "Movimentação de crédito registrada no histórico." });
    }
  }

  function startEditingEval(ev: Evaluation) {
    setEditingEval(ev);
    setEditPercentage(String(ev.percentage));
    setEditTotalQ(ev.total_questions !== null ? String(ev.total_questions) : "");
    setEditCorrectQ(ev.correct_answers !== null ? String(ev.correct_answers) : "");
    setEditIsApprox(ev.is_approximate);
    setEditContext(ev.approximate_context ?? "");
    setEditNotes(ev.notes ?? "");
  }

  async function handleSaveEditEval(e: React.FormEvent) {
    e.preventDefault();
    if (!editingEval) return;
    setBusy(true);
    const t = editTotalQ !== "" ? Number(editTotalQ) : null;
    const c = editCorrectQ !== "" ? Number(editCorrectQ) : null;
    const w = t !== null && c !== null ? t - c : null;

    const res = await updateEvaluationAction(editingEval.id, {
      discipline_id: editingEval.discipline_id,
      module_id: editingEval.module_id,
      topic_id: editingEval.topic_id,
      evaluation_type: editingEval.evaluation_type,
      source_platform: editingEval.source_platform,
      occurred_at: editingEval.occurred_at,
      is_date_unknown: editingEval.is_date_unknown,
      is_historical_reference: editingEval.is_historical_reference,
      is_approximate: editIsApprox,
      approximate_context: editContext || null,
      total_questions: t,
      correct_answers: c,
      wrong_answers: w,
      percentage: t === null ? Number(editPercentage) : undefined,
      notes: editNotes || null,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao atualizar registro." });
    } else {
      setEditingEval(null);
      setFeedback({ kind: "success", message: "Registro atualizado com sucesso." });
    }
  }

  async function handleConfirmDeleteEval() {
    if (!deletingEvalId) return;
    setBusy(true);
    const res = await deleteEvaluationAction(deletingEvalId);
    setBusy(false);
    setDeletingEvalId(null);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro ao excluir." });
    else setFeedback({ kind: "success", message: "Registro removido com trilha de auditoria." });
  }

  const historicalRefs = snapshot.evaluations.filter((e) => e.is_historical_reference);
  const realEvals = snapshot.evaluations.filter((e) => !e.is_historical_reference);

  const fullMockPreview = useMemo(() => {
    let q = 0;
    let c = 0;
    for (const d of snapshot.disciplines) {
      const s = sections[d.id];
      if (!s || s.correct === "" || Number(s.total) <= 0) continue;
      q += Number(s.total);
      c += Number(s.correct);
    }
    if (q === 0) return null;
    return { q, c, pct: ((c / q) * 100).toFixed(1) };
  }, [sections, snapshot.disciplines]);

  return (
    <div className="space-y-8">
      <DailyMockExamsClient snapshot={snapshot} />

      <div className="border-t border-slate-800 pt-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              Aero Simulados — Registro Manual &amp; Créditos
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Gestão externa sem hospedar banco de questões ou simular integração automática inexistente.
            </p>
          </div>

        {snapshot.profile.aero_simulados_url ? (
          <a
            href={snapshot.profile.aero_simulados_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Abrir Aero Simulados externo <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <Link
            href="/configuracoes"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            Configurar link externo nas Configurações
          </Link>
        )}
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Formulário de teste por disciplina / assunto */}
        <Card>
          <h2 className="text-base font-semibold text-white flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-cyan-300" />
            Registrar Teste / Questões (Aero Simulados)
          </h2>
          <form onSubmit={handleSubmitEvaluation} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Disciplina</label>
                <select
                  value={disciplineId}
                  onChange={(e) => {
                    setDisciplineId(e.target.value);
                    setTopicId("");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                >
                  {snapshot.disciplines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Assunto (opcional)</label>
                <select
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                >
                  <option value="">Geral da disciplina</option>
                  {topicsForSelectedDisc.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Tipo</label>
                <select
                  value={evalType}
                  onChange={(e) =>
                    setEvalType(e.target.value as "aero_discipline_test" | "aero_topic_questions")
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="aero_discipline_test">Teste disciplina</option>
                  <option value="aero_topic_questions">Questões assunto</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Total questões</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={totalQ}
                  onChange={(e) => setTotalQ(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Acertos</label>
                <input
                  type="number"
                  min={0}
                  max={Number(totalQ) || undefined}
                  required
                  value={correctQ}
                  onChange={(e) => setCorrectQ(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Erros (auto se vazio)</label>
                <input
                  type="number"
                  min={0}
                  value={wrongQ}
                  onChange={(e) => setWrongQ(e.target.value)}
                  placeholder={
                    correctQ !== "" ? String(Math.max(0, Number(totalQ) - Number(correctQ))) : "-"
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-slate-300 mb-1">Tempo gasto (min)</label>
                <input
                  type="number"
                  min={1}
                  value={durationMin}
                  onChange={(e) => setDurationMin(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Créditos usados</label>
                <input
                  type="number"
                  min={0}
                  value={creditsUsedSingle}
                  onChange={(e) => setCreditsUsedSingle(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#080e1b] px-3 py-2">
                <span className="text-slate-400">Calculado: </span>
                <span className="font-mono font-bold text-cyan-300">
                  {computedPreviewPercent !== null ? `${computedPreviewPercent}%` : "--"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Dificuldades encontradas</label>
                <input
                  type="text"
                  value={difficulties}
                  onChange={(e) => setDifficulties(e.target.value)}
                  placeholder="Ex: espaço aéreo classe D"
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Observações</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Salvar resultado
            </button>
          </form>
        </Card>

        {/* Controle de Créditos */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Coins className="h-4 w-4 text-amber-300" />
              Controle Manual de Créditos
            </h2>
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-sm font-mono font-bold text-amber-200">
              Saldo: {currentCreditBalance}
            </div>
          </div>

          <form onSubmit={handleCreditSubmit} className="space-y-3 text-xs mb-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 mb-1">Operação</label>
                <select
                  value={movType}
                  onChange={(e) =>
                    setMovType(e.target.value as "credit_add" | "credit_use" | "adjustment")
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                >
                  <option value="credit_add">Adicionar créditos (+)</option>
                  <option value="credit_use">Registrar uso (-)</option>
                  <option value="adjustment">Ajuste manual (+/-)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Quantidade</label>
                <input
                  type="number"
                  required
                  value={movAmount}
                  onChange={(e) => setMovAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Descrição / Motivo</label>
              <input
                type="text"
                required
                value={movDesc}
                onChange={(e) => setMovDesc(e.target.value)}
                placeholder="Ex: Pacote mensal ou Simulado Completo #1"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Registrar movimentação auditável
            </button>
          </form>

          <div className="text-xs font-semibold text-slate-300 mb-2">
            Histórico de movimentações
          </div>
          {snapshot.creditMovements.length === 0 ? (
            <p className="text-xs text-slate-500">Nenhuma movimentação registrada ainda.</p>
          ) : (
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-800/80 text-xs">
              {snapshot.creditMovements.map((m) => (
                <div key={m.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-slate-200">{m.description}</div>
                    <div className="text-[11px] text-slate-500">
                      {formatDateTimeBR(m.occurred_at, tz)}
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className={m.amount >= 0 ? "text-emerald-300" : "text-rose-300"}>
                      {m.amount > 0 ? `+${m.amount}` : m.amount}
                    </div>
                    <div className="text-[11px] text-slate-400">Saldo: {m.balance_after}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Simulado Completo das 5 Disciplinas */}
      <Card>
        <h2 className="text-base font-semibold text-white mb-1">
          Registrar Simulado Completo (5 Disciplinas)
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Preserva o resultado global e o resultado individual por matéria sem duplicar o volume de questões nos cálculos.
        </p>
        <form onSubmit={handleSubmitFullExam} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 mb-1">Título do simulado</label>
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Data e hora</label>
              <input
                type="datetime-local"
                required
                value={examDateLocal}
                onChange={(e) => setExamDateLocal(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-300 mb-1">Duração (min)</label>
                <input
                  type="number"
                  min={1}
                  value={examDuration}
                  onChange={(e) => setExamDuration(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Créditos</label>
                <input
                  type="number"
                  min={0}
                  value={examCreditsUsed}
                  onChange={(e) => setExamCreditsUsed(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {snapshot.disciplines.map((d) => (
              <div
                key={d.id}
                className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 space-y-2"
              >
                <div className="font-semibold text-slate-100">
                  {d.code} — {d.name}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400">Questões</label>
                    <input
                      type="number"
                      min={1}
                      value={sections[d.id]?.total ?? "20"}
                      onChange={(e) =>
                        setSections((prev) => ({
                          ...prev,
                          [d.id]: { ...prev[d.id], total: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-slate-700 bg-[#070b14] px-2 py-1 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400">Acertos</label>
                    <input
                      type="number"
                      min={0}
                      max={Number(sections[d.id]?.total) || undefined}
                      value={sections[d.id]?.correct ?? ""}
                      onChange={(e) =>
                        setSections((prev) => ({
                          ...prev,
                          [d.id]: { ...prev[d.id], correct: e.target.value },
                        }))
                      }
                      className="w-full rounded border border-slate-700 bg-[#070b14] px-2 py-1 text-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Salvar Simulado Completo
            </button>
            {fullMockPreview && (
              <div className="rounded-lg border border-slate-800 bg-[#080e1b] px-3 py-2 font-mono text-xs">
                Total parcial: {fullMockPreview.c}/{fullMockPreview.q} ({fullMockPreview.pct}%)
              </div>
            )}
          </div>
        </form>
      </Card>

      {/* Simulados completos registrados */}
      {snapshot.fullMockExams.length > 0 && (
        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Histórico de Simulados Completos ({snapshot.fullMockExams.length})
          </h2>
          <div className="space-y-2 text-xs">
            {snapshot.fullMockExams.map((ex) => (
              <div
                key={ex.id}
                className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-white">{ex.exam_title}</div>
                  <div className="text-[11px] text-slate-400">
                    {formatDateTimeBR(ex.occurred_at, tz)} • {ex.total_correct}/{ex.total_questions} acertos
                  </div>
                </div>
                <Badge tone={ex.percentage >= 70 ? "green" : "amber"}>
                  {ex.percentage.toFixed(1)}%
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Avaliações Reais & Referências Históricas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">
            Avaliações Recentes Registradas ({realEvals.length})
          </h2>
          {realEvals.length === 0 ? (
            <EmptyState
              title="Nenhuma avaliação recente registrada"
              description="Após realizar testes ou simulados no Aero Simulados, registre aqui para alimentar o cronograma adaptativo e o Índice de Prontidão."
            />
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {realEvals.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-medium text-white">
                      {discMap.get(ev.discipline_id)?.name ?? "-"}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {ev.occurred_at ? formatDateTimeBR(ev.occurred_at, tz) : "-"} •{" "}
                      {ev.correct_answers}/{ev.total_questions} questões
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={ev.percentage >= 70 ? "green" : "amber"}>
                      {ev.percentage.toFixed(1)}%
                    </Badge>
                    <button
                      type="button"
                      onClick={() => startEditingEval(ev)}
                      className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                      title="Editar avaliação"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingEvalId(ev.id)}
                      className="rounded border border-rose-500/30 p-1 text-rose-300 hover:bg-rose-500/15"
                      title="Excluir avaliação"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-white mb-1">
            Referências Históricas Iniciais (Seção 18)
          </h2>
          <p className="text-xs text-slate-400 mb-3">
            Registros provisórios sem data/quantidade fabricadas. Você pode corrigir, complementar ou substituir cada registro.
          </p>
          <div className="space-y-2 text-xs">
            {historicalRefs.map((ref) => (
              <div
                key={ref.id}
                className="rounded-lg border border-slate-800 bg-[#080e1b] p-2.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-medium text-slate-100">
                    {discMap.get(ref.discipline_id)?.name ?? "-"}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Data desconhecida •{" "}
                    {ref.is_approximate
                      ? ref.approximate_context ?? "Valor aproximado"
                      : "Referência histórica"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">
                    {ref.is_approximate ? `~${ref.percentage.toFixed(0)}%` : `${ref.percentage.toFixed(0)}%`}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => startEditingEval(ref)}
                    className="rounded border border-slate-700 p-1 text-slate-300 hover:bg-slate-800"
                    title="Corrigir ou complementar referência histórica"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Modal de edição */}
      {editingEval && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveEditEval} className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-white">
              Editar Registro — {discMap.get(editingEval.discipline_id)?.name}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-slate-300 mb-1">Total questões</label>
                <input
                  type="number"
                  min={1}
                  value={editTotalQ}
                  onChange={(e) => setEditTotalQ(e.target.value)}
                  placeholder="Opcional p/ ref."
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Acertos</label>
                <input
                  type="number"
                  min={0}
                  value={editCorrectQ}
                  onChange={(e) => setEditCorrectQ(e.target.value)}
                  placeholder="Opcional p/ ref."
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">% (se sem qtd)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  disabled={editTotalQ !== ""}
                  value={editPercentage}
                  onChange={(e) => setEditPercentage(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white disabled:opacity-50"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-slate-300">
              <input type="checkbox" checked={editIsApprox} onChange={(e) => setEditIsApprox(e.target.checked)} />
              Valor aproximado
            </label>
            {editIsApprox && (
              <div>
                <label className="block text-slate-300 mb-1">Contexto da aproximação</label>
                <input
                  type="text"
                  value={editContext}
                  onChange={(e) => setEditContext(e.target.value)}
                  placeholder="Ex: Avaliação posterior aproximada"
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
            )}
            <div>
              <label className="block text-slate-300 mb-1">Contexto / Observações</label>
              <input type="text" value={editNotes} onChange={(e) => setEditNotes(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingEval(null)} className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300">Cancelar</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white">Salvar</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={deletingEvalId !== null}
        title="Excluir registro de avaliação?"
        description="A avaliação será removida dos cálculos de desempenho e prontidão, mantendo registro da exclusão em auditoria."
        confirmLabel="Excluir"
        danger
        busy={busy}
        onConfirm={handleConfirmDeleteEval}
        onCancel={() => setDeletingEvalId(null)}
      />
      </div>
    </div>
  );
}
