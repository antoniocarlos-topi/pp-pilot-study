import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ensureWorkspaceInitialized, syncOfficialSyllabusForUser } from "@/services/bootstrap-service";
import type {
  AeroCreditMovement,
  Discipline,
  Evaluation,
  FullMockExam,
  Goal,
  Material,
  ReviewHistoryEntry,
  ReviewItem,
  ScheduleActivity,
  SchedulePlan,
  SessionEvent,
  StudentProfile,
  StudyPreferences,
  StudySession,
  SyllabusModule,
  SyllabusSource,
  SyllabusTopic,
  WeeklyAdaptation,
} from "@/types/domain";

export interface WorkspaceSnapshot {
  userId: string;
  email: string | null;
  profile: StudentProfile;
  preferences: StudyPreferences;
  sources: SyllabusSource[];
  disciplines: Discipline[];
  modules: SyllabusModule[];
  topics: SyllabusTopic[];
  materials: Material[];
  plans: SchedulePlan[];
  activities: ScheduleActivity[];
  sessions: StudySession[];
  activeSessionEvents: SessionEvent[];
  fullMockExams: FullMockExam[];
  evaluations: Evaluation[];
  creditMovements: AeroCreditMovement[];
  reviews: ReviewItem[];
  reviewHistory: ReviewHistoryEntry[];
  weeklyAdaptations: WeeklyAdaptation[];
  goals: Goal[];
}

async function queryAllWorkspaceTables(supabase: SupabaseClient, userId: string) {
  return Promise.all([
    supabase.from("student_profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("study_preferences").select("*").eq("user_id", userId).maybeSingle(),
    supabase.from("syllabus_sources").select("*").eq("user_id", userId).order("created_at"),
    supabase.from("disciplines").select("*").eq("user_id", userId).order("sort_order"),
    supabase.from("syllabus_modules").select("*").eq("user_id", userId).order("sort_order"),
    supabase.from("syllabus_topics").select("*").eq("user_id", userId).order("sort_order"),
    supabase.from("materials").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("schedule_plans").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(10),
    supabase.from("schedule_activities").select("*").eq("user_id", userId).order("activity_date").order("start_time"),
    supabase.from("study_sessions").select("*").eq("user_id", userId).order("started_at", { ascending: false }).limit(200),
    supabase.from("full_mock_exams").select("*").eq("user_id", userId).order("occurred_at", { ascending: false }),
    supabase.from("evaluations").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    supabase.from("aero_credit_movements").select("*").eq("user_id", userId).order("occurred_at", { ascending: false }).order("created_at", { ascending: false }),
    supabase.from("reviews").select("*").eq("user_id", userId).order("scheduled_for"),
    supabase.from("review_history").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100),
    supabase.from("weekly_adaptations").select("*").eq("user_id", userId).order("week_start", { ascending: false }).limit(12),
    supabase.from("goals").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);
}

async function fetchWorkspaceSnapshotUncached(
  client?: SupabaseClient
): Promise<WorkspaceSnapshot | null> {
  const supabase = client ?? createSupabaseBrowserClient();
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser();

  if (authErr || !user) {
    return null;
  }

  // Otimização: busca tudo em paralelo primeiro; só executa o seed no 1º acesso ou se incompleto
  let results = await queryAllWorkspaceTables(supabase, user.id);

  const profileData = results[0].data as StudentProfile | null;
  const prefsData = results[1].data as StudyPreferences | null;

  const needsV2SyllabusSync =
    Boolean(profileData && prefsData && profileData.seed_completed) &&
    !(results[2].data ?? []).some((s: { title?: string }) =>
      String(s.title ?? "").includes("Portaria nº 9.592/SPL")
    );

  if (!profileData || !prefsData || !profileData.seed_completed) {
    await ensureWorkspaceInitialized(supabase, user);
    results = await queryAllWorkspaceTables(supabase, user.id);
  } else if (needsV2SyllabusSync) {
    await syncOfficialSyllabusForUser(supabase, user.id);
    results = await queryAllWorkspaceTables(supabase, user.id);
  }

  const [
    profileRes,
    prefsRes,
    sourcesRes,
    disciplinesRes,
    modulesRes,
    topicsRes,
    materialsRes,
    plansRes,
    activitiesRes,
    sessionsRes,
    fullExamsRes,
    evaluationsRes,
    creditsRes,
    reviewsRes,
    reviewHistRes,
    weeklyRes,
    goalsRes,
  ] = results;

  const firstError =
    profileRes.error ||
    prefsRes.error ||
    sourcesRes.error ||
    disciplinesRes.error ||
    modulesRes.error ||
    topicsRes.error ||
    materialsRes.error ||
    plansRes.error ||
    activitiesRes.error ||
    sessionsRes.error ||
    fullExamsRes.error ||
    evaluationsRes.error ||
    creditsRes.error ||
    reviewsRes.error ||
    reviewHistRes.error ||
    weeklyRes.error ||
    goalsRes.error;

  if (firstError) {
    throw new Error(`Erro ao carregar dados do estudante: ${firstError.message}`);
  }

  if (!profileRes.data || !prefsRes.data) {
    throw new Error("Perfil ou preferências do estudante não encontrados após inicialização.");
  }

  const sessions = (sessionsRes.data ?? []) as StudySession[];
  const openSession = sessions.find(
    (s) => s.status === "running" || s.status === "paused"
  );

  let activeSessionEvents: SessionEvent[] = [];
  if (openSession) {
    const { data: evData } = await supabase
      .from("session_events")
      .select("*")
      .eq("session_id", openSession.id)
      .order("event_at");
    activeSessionEvents = (evData ?? []) as SessionEvent[];
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: profileRes.data as StudentProfile,
    preferences: prefsRes.data as StudyPreferences,
    sources: (sourcesRes.data ?? []) as SyllabusSource[],
    disciplines: (disciplinesRes.data ?? []) as Discipline[],
    modules: (modulesRes.data ?? []) as SyllabusModule[],
    topics: (topicsRes.data ?? []) as SyllabusTopic[],
    materials: (materialsRes.data ?? []) as Material[],
    plans: (plansRes.data ?? []) as SchedulePlan[],
    activities: (activitiesRes.data ?? []) as ScheduleActivity[],
    sessions,
    activeSessionEvents,
    fullMockExams: (fullExamsRes.data ?? []) as FullMockExam[],
    evaluations: (evaluationsRes.data ?? []) as Evaluation[],
    creditMovements: (creditsRes.data ?? []) as AeroCreditMovement[],
    reviews: (reviewsRes.data ?? []) as ReviewItem[],
    reviewHistory: (reviewHistRes.data ?? []) as ReviewHistoryEntry[],
    weeklyAdaptations: (weeklyRes.data ?? []) as WeeklyAdaptation[],
    goals: (goalsRes.data ?? []) as Goal[],
  };
}

export async function fetchWorkspaceSnapshot(
  client?: SupabaseClient
): Promise<WorkspaceSnapshot | null> {
  return fetchWorkspaceSnapshotUncached(client);
}
