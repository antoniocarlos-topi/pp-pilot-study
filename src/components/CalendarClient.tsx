"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import {
  createManualActivityAction,
  updateAndRescheduleActivityAction,
} from "@/app/actions/schedule-timer-actions";
import { getWeekBounds } from "@/domain/schedule-engine";
import {
  addDaysToDateKey,
  formatDateBR,
  formatTime24h,
  getWeekdayFromDateKey,
  toDateKeyInTimezone,
  zonedDateTimeToUtc,
} from "@/lib/timezone";
import { Badge, Card, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ActivityType, ReviewItem, ScheduleActivity } from "@/types/domain";

type CalendarViewMode = "day" | "week" | "month";

export function CalendarClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const tz = snapshot.profile.timezone;
  const todayKey = useMemo(() => toDateKeyInTimezone(new Date(), tz), [tz]);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("week");
  const [cursorDateKey, setCursorDateKey] = useState(todayKey);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const [editing, setEditing] = useState<ScheduleActivity | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editType, setEditType] = useState<ActivityType>("theory_study");
  const [editDiscId, setEditDiscId] = useState("");
  const [editTopicId, setEditTopicId] = useState("");
  const [editMaterialId, setEditMaterialId] = useState("");
  const [editObjective, setEditObjective] = useState("");
  const [editDate, setEditDate] = useState(todayKey);
  const [editStart, setEditStart] = useState("14:00");
  const [editMinutes, setEditMinutes] = useState("45");
  const [allowOverlap, setAllowOverlap] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDiscId, setNewDiscId] = useState(snapshot.disciplines[0]?.id ?? "");
  const [newTopicId, setNewTopicId] = useState("");
  const [newMaterialId, setNewMaterialId] = useState("");
  const [newType, setNewType] = useState<ActivityType>("theory_study");
  const [newDate, setNewDate] = useState(todayKey);
  const [newStart, setNewStart] = useState("14:00");
  const [newMinutes, setNewMinutes] = useState("45");

  const visibleDays = useMemo(() => {
    if (viewMode === "day") return [cursorDateKey];
    if (viewMode === "week") {
      const { weekStart } = getWeekBounds(cursorDateKey, tz);
      return Array.from({ length: 7 }, (_, i) => addDaysToDateKey(weekStart, i));
    }
    const [y, m] = cursorDateKey.split("-").map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = String(i + 1).padStart(2, "0");
      return `${y}-${String(m).padStart(2, "0")}-${d}`;
    });
  }, [viewMode, cursorDateKey, tz]);

  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ScheduleActivity[]>();
    for (const a of snapshot.activities) {
      const arr = map.get(a.activity_date) ?? [];
      arr.push(a);
      map.set(a.activity_date, arr);
    }
    return map;
  }, [snapshot.activities]);

  const reviewsByDate = useMemo(() => {
    const map = new Map<string, ReviewItem[]>();
    for (const r of snapshot.reviews) {
      if (r.status === "cancelled") continue;
      const arr = map.get(r.scheduled_for) ?? [];
      arr.push(r);
      map.set(r.scheduled_for, arr);
    }
    return map;
  }, [snapshot.reviews]);

  const topicMap = useMemo(
    () => new Map(snapshot.topics.map((t) => [t.id, t])),
    [snapshot.topics]
  );

  const topicsForNewDisc = useMemo(
    () => snapshot.topics.filter((t) => t.discipline_id === newDiscId && !t.archived_at),
    [snapshot.topics, newDiscId]
  );

  const topicsForEditDisc = useMemo(
    () => snapshot.topics.filter((t) => t.discipline_id === editDiscId && !t.archived_at),
    [snapshot.topics, editDiscId]
  );

  const activeMaterials = useMemo(
    () => snapshot.materials.filter((m) => !m.archived_at),
    [snapshot.materials]
  );

  function shiftCursor(direction: -1 | 1) {
    if (viewMode === "day") setCursorDateKey(addDaysToDateKey(cursorDateKey, direction));
    else if (viewMode === "week") setCursorDateKey(addDaysToDateKey(cursorDateKey, direction * 7));
    else setCursorDateKey(addDaysToDateKey(cursorDateKey, direction * 30));
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setFeedback(null);
    const mins = Math.max(5, Number(editMinutes));
    const startUtc = zonedDateTimeToUtc(editDate, editStart, tz);
    const endUtc = new Date(startUtc.getTime() + mins * 60_000);

    const res = await updateAndRescheduleActivityAction({
      activityId: editing.id,
      title: editTitle,
      discipline_id: editType === "break" ? null : editDiscId || null,
      topic_id: editType === "break" ? null : editTopicId || null,
      material_id: editType === "break" ? null : editMaterialId || null,
      activity_type: editType,
      objective_instruction: editObjective,
      newDateKey: editDate,
      newStartTimeIso: startUtc.toISOString(),
      newEndTimeIso: endUtc.toISOString(),
      plannedMinutes: mins,
      allowIntentionalOverlap: allowOverlap,
      reason: "Alterada pelo calendário",
    });

    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Conflito ou erro." });
    else {
      setEditing(null);
      setFeedback({ kind: "success", message: "Atividade atualizada no calendário." });
    }
  }

  async function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const mins = Math.max(5, Number(newMinutes));
    const startUtc = zonedDateTimeToUtc(newDate, newStart, tz);
    const endUtc = new Date(startUtc.getTime() + mins * 60_000);

    const res = await createManualActivityAction({
      discipline_id: newType === "break" ? null : newDiscId || null,
      topic_id: newType === "break" ? null : newTopicId || null,
      material_id: newType === "break" ? null : newMaterialId || null,
      activity_date: newDate,
      start_time: startUtc.toISOString(),
      end_time: endUtc.toISOString(),
      planned_minutes: mins,
      activity_type: newType,
      title: newTitle,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setNewTitle("");
      setFeedback({ kind: "success", message: "Atividade adicionada ao calendário." });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-cyan-300" />
            Calendário e Reagendamento
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Visualizações diária, semanal e mensal com verificação automática de conflitos e associação de materiais.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-700 bg-[#080e1b] p-0.5 text-xs">
            {(["day", "week", "month"] as CalendarViewMode[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-md px-3 py-1.5 font-medium ${
                  viewMode === m ? "bg-blue-600 text-white" : "text-slate-300"
                }`}
              >
                {m === "day" ? "Diária" : m === "week" ? "Semanal" : "Mensal"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => shiftCursor(-1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Período anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursorDateKey(todayKey)}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => shiftCursor(1)}
            className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            aria-label="Próximo período"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Adicionar atividade manual */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Agendar Atividade Manual
        </h2>
        <form onSubmit={handleCreateManual} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
          <input
            type="text"
            required
            placeholder="Título da atividade"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="sm:col-span-2 rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
          />
          <select
            value={newDiscId}
            onChange={(e) => {
              setNewDiscId(e.target.value);
              setNewTopicId("");
            }}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
          >
            {snapshot.disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as ActivityType)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
          >
            <option value="theory_study">Estudo teórico</option>
            <option value="reading">Leitura</option>
            <option value="video_lesson">Vídeo-aula</option>
            <option value="notes_summary">Anotações</option>
            <option value="aero_questions">Questões Aero</option>
            <option value="aero_mock_exam">Simulado Aero</option>
            <option value="review">Revisão</option>
          </select>

          <select
            value={newTopicId}
            onChange={(e) => setNewTopicId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
          >
            <option value="">Assunto (opcional)</option>
            {topicsForNewDisc.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            value={newMaterialId}
            onChange={(e) => setNewMaterialId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
          >
            <option value="">Material associado (opcional)</option>
            {activeMaterials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          <div className="flex gap-1.5">
            <input
              type="date"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2 py-2 text-white"
            />
            <input
              type="time"
              required
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              className="w-24 rounded-lg border border-slate-700 bg-[#070b14] px-2 py-2 text-white"
            />
          </div>
          <div className="flex gap-1.5">
            <input
              type="number"
              min={10}
              max={300}
              required
              value={newMinutes}
              onChange={(e) => setNewMinutes(e.target.value)}
              className="w-20 rounded-lg border border-slate-700 bg-[#070b14] px-2 py-2 text-white"
              title="Duração em minutos"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" /> Criar
            </button>
          </div>
        </form>
      </Card>

      {/* Grade de dias */}
      <div
        className={`grid gap-3 ${
          viewMode === "day"
            ? "grid-cols-1"
            : viewMode === "week"
            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7"
            : "grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7"
        }`}
      >
        {visibleDays.map((dayKey) => {
          const weekday = getWeekdayFromDateKey(dayKey, tz);
          const isSunday = weekday === 0;
          const isOff =
            !snapshot.preferences.active_weekdays.includes(weekday) ||
            (isSunday && snapshot.preferences.sunday_intensity === "off");
          const acts = activitiesByDate.get(dayKey) ?? [];
          const revs = reviewsByDate.get(dayKey) ?? [];

          return (
            <Card
              key={dayKey}
              className={`p-3 ${dayKey === todayKey ? "border-cyan-500/50" : ""}`}
            >
              <div className="flex items-center justify-between gap-1 pb-2 mb-2 border-b border-slate-800 text-xs">
                <span className="font-semibold text-white">{formatDateBR(dayKey, tz)}</span>
                {isOff ? (
                  <Badge tone="neutral">Descanso</Badge>
                ) : isSunday ? (
                  <Badge tone="amber">Dom. leve</Badge>
                ) : null}
              </div>

              <div className="space-y-1.5 text-xs">
                {acts.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setEditing(act);
                      setEditTitle(act.title);
                      setEditType(act.activity_type);
                      setEditDiscId(act.discipline_id ?? "");
                      setEditTopicId(act.topic_id ?? "");
                      setEditMaterialId(act.material_id ?? "");
                      setEditObjective(act.objective_instruction ?? "");
                      setEditDate(act.activity_date);
                      setEditStart(formatTime24h(act.start_time, tz));
                      setEditMinutes(String(act.planned_minutes));
                      setAllowOverlap(act.is_intentional_overlap);
                    }}
                    className={`w-full text-left rounded-md border p-2 transition-colors hover:border-cyan-500/50 ${
                      act.activity_type === "break"
                        ? "border-cyan-500/20 bg-cyan-950/15 text-cyan-200"
                        : act.status === "completed"
                        ? "border-emerald-500/30 bg-emerald-950/15"
                        : "border-slate-800 bg-[#080e1b]"
                    }`}
                  >
                    <div className="font-mono text-[10px] text-cyan-300">
                      {formatTime24h(act.start_time, tz)} ({act.planned_minutes}m)
                    </div>
                    <div className="font-medium text-slate-100 truncate">{act.title}</div>
                  </button>
                ))}

                {revs.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-md border border-amber-500/30 bg-amber-950/20 p-1.5 text-[11px] text-amber-200"
                  >
                    Revisão: {topicMap.get(rev.topic_id)?.title ?? "Assunto"}
                  </div>
                ))}

                {acts.length === 0 && revs.length === 0 && (
                  <p className="text-[11px] text-slate-500">Sem eventos</p>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Modal completo de edição / reagendamento */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-lg rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs"
          >
            <h3 className="text-base font-semibold text-white">
              Editar e Reagendar Atividade
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Tipo</label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as ActivityType)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="theory_study">Estudo teórico</option>
                  <option value="reading">Leitura</option>
                  <option value="video_lesson">Vídeo-aula</option>
                  <option value="notes_summary">Anotações</option>
                  <option value="aero_questions">Questões Aero</option>
                  <option value="aero_mock_exam">Simulado Aero</option>
                  <option value="review">Revisão</option>
                  <option value="break">Pausa</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Disciplina</label>
                <select
                  value={editDiscId}
                  onChange={(e) => {
                    setEditDiscId(e.target.value);
                    setEditTopicId("");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="">Nenhuma</option>
                  {snapshot.disciplines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Assunto</label>
                <select
                  value={editTopicId}
                  onChange={(e) => setEditTopicId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="">Geral</option>
                  {topicsForEditDisc.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Material associado</label>
                <select
                  value={editMaterialId}
                  onChange={(e) => setEditMaterialId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="">Nenhum</option>
                  {activeMaterials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-1">Instrução objetiva</label>
              <input
                type="text"
                value={editObjective}
                onChange={(e) => setEditObjective(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-slate-300 mb-1">Data</label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Início</label>
                <input
                  type="time"
                  required
                  value={editStart}
                  onChange={(e) => setEditStart(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Duração (min)</label>
                <input
                  type="number"
                  min={5}
                  required
                  value={editMinutes}
                  onChange={(e) => setEditMinutes(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-slate-300">
              <input
                type="checkbox"
                checked={allowOverlap}
                onChange={(e) => setAllowOverlap(e.target.checked)}
              />
              Permitir sobreposição intencional neste horário
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white hover:bg-blue-500"
              >
                Salvar alteração
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
