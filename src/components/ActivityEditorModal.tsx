"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import {
  createManualActivityAction,
  deleteActivityAction,
  duplicateActivityAction,
  updateAndRescheduleActivityAction,
} from "@/app/actions/schedule-timer-actions";
import { ACTIVITY_STATUS_LABELS, ACTIVITY_TYPE_LABELS } from "@/lib/labels";
import { addDaysToDateKey, formatTime24h, zonedDateTimeToUtc } from "@/lib/timezone";
import { ConfirmModal, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { ActivityStatus, ActivityType, ScheduleActivity } from "@/types/domain";

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

function minutesToHHmm(totalMins: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMins)));
  const h = String(Math.floor(clamped / 60)).padStart(2, "0");
  const m = String(clamped % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/** Calcula o próximo horário livre no dia selecionado para evitar conflitos ao adicionar manualmente. */
export function findNextAvailableStartHHmm(
  dateKey: string,
  activities: ScheduleActivity[],
  defaultStartHHmm: string,
  timezone: string
): string {
  const sameDay = activities
    .filter(
      (a) =>
        a.activity_date === dateKey &&
        a.status !== "cancelled" &&
        a.status !== "skipped"
    )
    .sort((a, b) => new Date(a.end_time).getTime() - new Date(b.end_time).getTime());

  if (sameDay.length === 0) return defaultStartHHmm.slice(0, 5);
  const lastEnd = formatTime24h(sameDay[sameDay.length - 1].end_time, timezone);
  const endMins = hhmmToMinutes(lastEnd);
  if (endMins >= 23 * 60 + 45) return defaultStartHHmm.slice(0, 5);
  return minutesToHHmm(endMins);
}

export function ActivityEditorModal(props: {
  open: boolean;
  mode: "create" | "edit";
  activity: ScheduleActivity | null;
  initialDateKey: string;
  snapshot: WorkspaceSnapshot;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  if (!props.open) return null;
  const instanceKey = `${props.mode}-${props.activity?.id ?? "new"}-${props.initialDateKey}`;
  return <ActivityEditorModalContent key={instanceKey} {...props} />;
}

function ActivityEditorModalContent({
  mode,
  activity,
  initialDateKey,
  snapshot,
  onClose,
  onSaved,
}: {
  open: boolean;
  mode: "create" | "edit";
  activity: ScheduleActivity | null;
  initialDateKey: string;
  snapshot: WorkspaceSnapshot;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const tz = snapshot.profile.timezone;
  const defaultSessionMins = snapshot.preferences.session_minutes || 45;
  const defaultStartPref = snapshot.preferences.default_start_time.slice(0, 5);
  const isEdit = mode === "edit" && Boolean(activity);

  const initialStart =
    isEdit && activity
      ? formatTime24h(activity.start_time, tz)
      : findNextAvailableStartHHmm(initialDateKey, snapshot.activities, defaultStartPref, tz);
  const initialMins =
    isEdit && activity ? activity.planned_minutes : defaultSessionMins;
  const initialEnd =
    isEdit && activity
      ? formatTime24h(activity.end_time, tz)
      : minutesToHHmm(hhmmToMinutes(initialStart) + initialMins);

  const [title, setTitle] = useState(isEdit && activity ? activity.title : "");
  const [activityType, setActivityType] = useState<ActivityType>(
    isEdit && activity ? activity.activity_type : "theory_study"
  );
  const [discId, setDiscId] = useState(
    isEdit && activity ? activity.discipline_id ?? "" : snapshot.disciplines[0]?.id ?? ""
  );
  const [topicId, setTopicId] = useState(
    isEdit && activity ? activity.topic_id ?? "" : ""
  );
  const [materialId, setMaterialId] = useState(
    isEdit && activity ? activity.material_id ?? "" : ""
  );
  const [objective, setObjective] = useState(
    isEdit && activity ? activity.objective_instruction ?? "" : ""
  );
  const [status, setStatus] = useState<ActivityStatus>(
    isEdit && activity ? activity.status : "pending"
  );
  const [dateKey, setDateKey] = useState(
    isEdit && activity ? activity.activity_date : initialDateKey
  );
  const [startHHmm, setStartHHmm] = useState(initialStart);
  const [endHHmm, setEndHHmm] = useState(initialEnd);
  const [durationMinutes, setDurationMinutes] = useState(String(initialMins));
  const [allowOverlap, setAllowOverlap] = useState(
    isEdit && activity ? activity.is_intentional_overlap : false
  );

  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    if (busy || confirmDeleteOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, confirmDeleteOpen, onClose]);

  const activeTopicsForDisc = useMemo(
    () =>
      snapshot.topics.filter(
        (t) => t.discipline_id === discId && !t.archived_at && t.parent_topic_id === null
      ),
    [snapshot.topics, discId]
  );

  const activeMaterials = useMemo(
    () => snapshot.materials.filter((m) => !m.archived_at),
    [snapshot.materials]
  );

  function handleStartChange(nextStart: string) {
    setStartHHmm(nextStart);
    const dur = Math.max(5, Number(durationMinutes) || defaultSessionMins);
    const sMin = hhmmToMinutes(nextStart);
    setEndHHmm(minutesToHHmm(sMin + dur));
  }

  function handleDurationChange(nextDurStr: string) {
    setDurationMinutes(nextDurStr);
    const dur = Number(nextDurStr);
    if (Number.isFinite(dur) && dur >= 5) {
      const sMin = hhmmToMinutes(startHHmm);
      setEndHHmm(minutesToHHmm(sMin + dur));
    }
  }

  function handleEndChange(nextEnd: string) {
    setEndHHmm(nextEnd);
    const diff = hhmmToMinutes(nextEnd) - hhmmToMinutes(startHHmm);
    if (diff > 0) {
      setDurationMinutes(String(diff));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    if (!title.trim()) {
      setLocalError("Informe o título da tarefa.");
      return;
    }

    const dur = hhmmToMinutes(endHHmm) - hhmmToMinutes(startHHmm);
    if (dur < 5) {
      setLocalError("O horário de término deve ser pelo menos 5 minutos após o início (no mesmo dia).");
      return;
    }
    if (dur > 720) {
      setLocalError("A duração máxima de um único bloco é de 720 minutos (12h).");
      return;
    }

    const startUtc = zonedDateTimeToUtc(dateKey, startHHmm, tz);
    const endUtc = new Date(startUtc.getTime() + dur * 60_000);

    setBusy(true);
    if (mode === "edit" && activity) {
      const res = await updateAndRescheduleActivityAction({
        activityId: activity.id,
        title: title.trim(),
        discipline_id: activityType === "break" ? null : discId || null,
        topic_id: activityType === "break" ? null : topicId || null,
        material_id: activityType === "break" ? null : materialId || null,
        activity_type: activityType,
        objective_instruction: objective,
        status,
        newDateKey: dateKey,
        newStartTimeIso: startUtc.toISOString(),
        newEndTimeIso: endUtc.toISOString(),
        plannedMinutes: dur,
        allowIntentionalOverlap: allowOverlap,
        reason: "Editada pelo estudante",
      });
      setBusy(false);
      if (!res.ok) {
        setLocalError(res.error ?? "Erro ao atualizar atividade.");
        return;
      }
      onSaved("Atividade atualizada com sucesso.");
      onClose();
    } else {
      const res = await createManualActivityAction({
        discipline_id: activityType === "break" ? null : discId || null,
        topic_id: activityType === "break" ? null : topicId || null,
        material_id: activityType === "break" ? null : materialId || null,
        activity_date: dateKey,
        start_time: startUtc.toISOString(),
        end_time: endUtc.toISOString(),
        planned_minutes: dur,
        activity_type: activityType,
        title: title.trim(),
        objective_instruction: objective,
        allowIntentionalOverlap: allowOverlap,
      });
      setBusy(false);
      if (!res.ok) {
        setLocalError(res.error ?? "Erro ao adicionar atividade.");
        return;
      }
      onSaved("Nova atividade adicionada ao cronograma.");
      onClose();
    }
  }

  async function handleDuplicateNextDay() {
    if (!activity) return;
    setLocalError(null);
    const dur = Math.max(5, Number(durationMinutes) || activity.planned_minutes);
    const targetDate = addDaysToDateKey(dateKey, 1);
    const nextStart = findNextAvailableStartHHmm(
      targetDate,
      snapshot.activities,
      startHHmm,
      tz
    );
    const startUtc = zonedDateTimeToUtc(targetDate, nextStart, tz);
    const endUtc = new Date(startUtc.getTime() + dur * 60_000);

    setBusy(true);
    const res = await duplicateActivityAction({
      activityId: activity.id,
      targetDateKey: targetDate,
      newStartTimeIso: startUtc.toISOString(),
      newEndTimeIso: endUtc.toISOString(),
      allowIntentionalOverlap: allowOverlap,
    });
    setBusy(false);
    if (!res.ok) {
      setLocalError(res.error ?? "Erro ao duplicar atividade.");
      return;
    }
    onSaved(`Atividade duplicada para ${targetDate.split("-").reverse().join("/")} às ${nextStart}.`);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "edit" ? "Editar tarefa do cronograma" : "Nova tarefa do cronograma"}
      onClick={() => {
        if (!busy && !confirmDeleteOpen) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-white">
            {mode === "edit" ? "Editar Tarefa / Horário" : "Adicionar Nova Tarefa ao Cronograma"}
          </h3>
          {mode === "create" && (
            <button
              type="button"
              onClick={() => {
                const disc = snapshot.disciplines.find((d) => d.id === discId);
                const top = activeTopicsForDisc.find((t) => t.id === topicId);
                const typeLabel = ACTIVITY_TYPE_LABELS[activityType] ?? "Estudo";
                if (activityType === "break") setTitle("Pausa para descanso");
                else if (top) setTitle(`${typeLabel}: ${top.title}`);
                else if (disc) setTitle(`${typeLabel} — ${disc.name}`);
                else setTitle(typeLabel);
              }}
              className="rounded border border-slate-700 px-2 py-1 text-[11px] text-cyan-300 hover:bg-slate-800"
            >
              Sugerir título
            </button>
          )}
        </div>

        {localError && (
          <StatusBanner kind="error" message={localError} onDismiss={() => setLocalError(null)} />
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="sm:col-span-2">
            <label className="block text-slate-300 mb-1">Título *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Espaços Aéreos e Questões no Aero Simulados"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1">Tipo de atividade</label>
            <select
              value={activityType}
              onChange={(e) => {
                const nextType = e.target.value as ActivityType;
                setActivityType(nextType);
                if (nextType === "break" && !title.trim()) {
                  setTitle("Pausa / Intervalo");
                }
              }}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
            >
              {Object.entries(ACTIVITY_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {mode === "edit" ? (
            <div>
              <label className="block text-slate-300 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ActivityStatus)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
              >
                {Object.entries(ACTIVITY_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-slate-300 mb-1">Data *</label>
              <input
                type="date"
                required
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
              />
            </div>
          )}

          {activityType !== "break" && (
            <>
              <div>
                <label className="block text-slate-300 mb-1">Disciplina</label>
                <select
                  value={discId}
                  onChange={(e) => {
                    setDiscId(e.target.value);
                    setTopicId("");
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="">Nenhuma / Geral</option>
                  {snapshot.disciplines.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Assunto específico</label>
                <select
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
                >
                  <option value="">Geral da disciplina</option>
                  {activeTopicsForDisc.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-300 mb-1">Material associado</label>
                <select
                  value={materialId}
                  onChange={(e) => setMaterialId(e.target.value)}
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
            </>
          )}

          <div className="sm:col-span-2">
            <label className="block text-slate-300 mb-1">Instrução objetiva / Observações</label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="O que estudar ou resolver nesta sessão"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>
        </div>

        <div className={`grid gap-2.5 ${mode === "edit" ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
          {mode === "edit" && (
            <div>
              <label className="block text-slate-300 mb-1">Data *</label>
              <input
                type="date"
                required
                value={dateKey}
                onChange={(e) => setDateKey(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white"
              />
            </div>
          )}
          <div>
            <label className="block text-slate-300 mb-1">Início *</label>
            <input
              type="time"
              required
              value={startHHmm}
              onChange={(e) => handleStartChange(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Término *</label>
            <input
              type="time"
              required
              value={endHHmm}
              onChange={(e) => handleEndChange(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-slate-300 mb-1">Duração (min) *</label>
            <input
              type="number"
              min={5}
              max={720}
              required
              value={durationMinutes}
              onChange={(e) => handleDurationChange(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-white font-mono"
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
          {mode === "edit" && activity ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmDeleteOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-rose-200 hover:bg-rose-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Excluir
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleDuplicateNextDay}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-slate-200 hover:bg-slate-800 disabled:opacity-50"
              >
                <Copy className="h-3.5 w-3.5" /> Duplicar p/ dia seguinte
              </button>
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {busy ? "Salvando..." : mode === "edit" ? "Salvar alterações" : "Adicionar tarefa"}
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        open={confirmDeleteOpen}
        title="Excluir tarefa do cronograma?"
        description="Esta tarefa será removida permanentemente do cronograma. O histórico de sessões já cronometradas é preservado."
        confirmLabel="Confirmar exclusão"
        danger
        busy={busy}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          if (!activity) return;
          setBusy(true);
          const res = await deleteActivityAction(activity.id);
          setBusy(false);
          setConfirmDeleteOpen(false);
          if (!res.ok) {
            setLocalError(res.error ?? "Erro ao excluir tarefa.");
            return;
          }
          onSaved("Tarefa excluída do cronograma.");
          onClose();
        }}
      />
    </div>
  );
}
