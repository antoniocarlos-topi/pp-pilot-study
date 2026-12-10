import type { ActivityType, SessionEvent, SessionStatus, StudySession } from "@/types/domain";

export interface TimerSnapshot {
  effectiveSeconds: number;
  pauseSeconds: number;
  remainingSeconds: number;
  isOvertime: boolean;
  isBreak: boolean;
  status: SessionStatus;
}

/**
 * Calcula o estado atual do temporizador exclusivamente a partir dos timestamps persistidos,
 * garantindo restauração fiel após reload/reabertura do navegador e nunca contando pausas como estudo efetivo.
 */
export function computeTimerSnapshot(
  session: StudySession,
  nowMs: number = Date.now(),
  events: SessionEvent[] = []
): TimerSnapshot {
  let effective = session.accumulated_effective_seconds;
  let pause = session.accumulated_pause_seconds;

  if (session.status === "running" && session.last_resumed_at) {
    const resumedAtMs = new Date(session.last_resumed_at).getTime();
    const deltaSec = Math.max(0, Math.floor((nowMs - resumedAtMs) / 1000));
    if (session.is_break) {
      pause += deltaSec;
    } else {
      effective += deltaSec;
    }
  } else if (session.status === "paused" && !session.is_break && events.length > 0) {
    // Se pausada, o tempo decorrido desde o último evento 'pause' pertence à pausa, nunca ao estudo efetivo
    const lastPause = [...events]
      .reverse()
      .find((e) => e.event_type === "pause");
    if (lastPause) {
      const pauseAtMs = new Date(lastPause.event_at).getTime();
      pause += Math.max(0, Math.floor((nowMs - pauseAtMs) / 1000));
    }
  }

  const activeDuration = session.is_break ? pause : effective;
  const remaining = Math.max(0, session.planned_seconds - activeDuration);

  return {
    effectiveSeconds: Math.max(0, effective + session.manual_adjustment_seconds),
    pauseSeconds: Math.max(0, pause),
    remainingSeconds: remaining,
    isOvertime: activeDuration >= session.planned_seconds,
    isBreak: session.is_break,
    status: session.status,
  };
}

export function startTimerSessionState(params: {
  id: string;
  user_id: string;
  activity_id: string | null;
  discipline_id: string | null;
  topic_id: string | null;
  session_type: ActivityType;
  planned_minutes: number;
  nowIso: string;
}): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  const isBreak = params.session_type === "break";
  const session: StudySession = {
    id: params.id,
    user_id: params.user_id,
    activity_id: params.activity_id,
    discipline_id: params.discipline_id,
    topic_id: params.topic_id,
    session_type: params.session_type,
    is_break: isBreak,
    status: "running",
    started_at: params.nowIso,
    last_resumed_at: params.nowIso,
    ended_at: null,
    accumulated_effective_seconds: 0,
    accumulated_pause_seconds: 0,
    planned_seconds: Math.max(60, Math.round(params.planned_minutes * 60)),
    manual_adjustment_seconds: 0,
    notes: null,
    created_at: params.nowIso,
    updated_at: params.nowIso,
  };

  return {
    session,
    event: {
      user_id: params.user_id,
      session_id: params.id,
      event_type: "start",
      event_at: params.nowIso,
      delta_seconds: 0,
      reason: isBreak ? "Início de pausa" : "Início de sessão de estudo",
    },
  };
}

export function pauseTimerSessionState(
  session: StudySession,
  nowIso: string
): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  if (session.status !== "running" || !session.last_resumed_at) {
    throw new Error("Apenas sessões em andamento podem ser pausadas.");
  }

  const nowMs = new Date(nowIso).getTime();
  const resumedMs = new Date(session.last_resumed_at).getTime();
  const delta = Math.max(0, Math.floor((nowMs - resumedMs) / 1000));

  const updated: StudySession = {
    ...session,
    status: "paused",
    last_resumed_at: null,
    accumulated_effective_seconds: session.is_break
      ? session.accumulated_effective_seconds
      : session.accumulated_effective_seconds + delta,
    accumulated_pause_seconds: session.is_break
      ? session.accumulated_pause_seconds + delta
      : session.accumulated_pause_seconds,
    updated_at: nowIso,
  };

  return {
    session: updated,
    event: {
      user_id: session.user_id,
      session_id: session.id,
      event_type: "pause",
      event_at: nowIso,
      delta_seconds: delta,
      reason: "Pausa manual",
    },
  };
}

export function resumeTimerSessionState(
  session: StudySession,
  nowIso: string,
  lastPauseIso?: string | null
): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  if (session.status !== "paused") {
    throw new Error("Apenas sessões pausadas podem ser retomadas.");
  }

  const nowMs = new Date(nowIso).getTime();
  const pauseDelta =
    lastPauseIso && !session.is_break
      ? Math.max(0, Math.floor((nowMs - new Date(lastPauseIso).getTime()) / 1000))
      : 0;

  const updated: StudySession = {
    ...session,
    status: "running",
    last_resumed_at: nowIso,
    accumulated_pause_seconds: session.accumulated_pause_seconds + pauseDelta,
    updated_at: nowIso,
  };

  return {
    session: updated,
    event: {
      user_id: session.user_id,
      session_id: session.id,
      event_type: "resume",
      event_at: nowIso,
      delta_seconds: pauseDelta,
      reason: "Retomada de sessão",
    },
  };
}

export function completeTimerSessionState(
  session: StudySession,
  nowIso: string,
  lastPauseIso?: string | null
): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  if (session.status === "completed" || session.status === "cancelled") {
    throw new Error("Sessão já encerrada.");
  }

  const nowMs = new Date(nowIso).getTime();
  let deltaEffective = 0;
  let deltaPause = 0;

  if (session.status === "running" && session.last_resumed_at) {
    const delta = Math.max(
      0,
      Math.floor((nowMs - new Date(session.last_resumed_at).getTime()) / 1000)
    );
    if (session.is_break) deltaPause = delta;
    else deltaEffective = delta;
  } else if (session.status === "paused" && lastPauseIso && !session.is_break) {
    deltaPause = Math.max(
      0,
      Math.floor((nowMs - new Date(lastPauseIso).getTime()) / 1000)
    );
  }

  const updated: StudySession = {
    ...session,
    status: "completed",
    last_resumed_at: null,
    ended_at: nowIso,
    accumulated_effective_seconds:
      session.accumulated_effective_seconds + deltaEffective,
    accumulated_pause_seconds: session.accumulated_pause_seconds + deltaPause,
    updated_at: nowIso,
  };

  return {
    session: updated,
    event: {
      user_id: session.user_id,
      session_id: session.id,
      event_type: "complete",
      event_at: nowIso,
      delta_seconds: session.is_break ? deltaPause : deltaEffective,
      reason: session.is_break ? "Pausa concluída" : "Sessão concluída",
    },
  };
}

export function resetTimerSessionState(
  session: StudySession,
  nowIso: string,
  reason: string = "Reinício confirmado pelo estudante"
): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  const updated: StudySession = {
    ...session,
    status: "running",
    started_at: nowIso,
    last_resumed_at: nowIso,
    ended_at: null,
    accumulated_effective_seconds: 0,
    accumulated_pause_seconds: 0,
    manual_adjustment_seconds: 0,
    updated_at: nowIso,
  };

  return {
    session: updated,
    event: {
      user_id: session.user_id,
      session_id: session.id,
      event_type: "reset",
      event_at: nowIso,
      delta_seconds: 0,
      reason,
    },
  };
}

export function cancelTimerSessionState(
  session: StudySession,
  nowIso: string,
  reason: string = "Sessão cancelada pelo estudante"
): { session: StudySession; event: Omit<SessionEvent, "id" | "created_at"> } {
  const updated: StudySession = {
    ...session,
    status: "cancelled",
    last_resumed_at: null,
    ended_at: nowIso,
    notes: session.notes ? `${session.notes}\n[Cancelada]: ${reason}` : `[Cancelada]: ${reason}`,
    updated_at: nowIso,
  };

  return {
    session: updated,
    event: {
      user_id: session.user_id,
      session_id: session.id,
      event_type: "cancel",
      event_at: nowIso,
      delta_seconds: 0,
      reason,
    },
  };
}
