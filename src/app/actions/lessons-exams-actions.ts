import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { notifyWorkspaceRefresh } from "@/lib/workspace-sync";
import type {
  DisciplineCode,
  MockExam,
  MockExamDifficultyFilter,
  MockExamQuestionItem,
  MockExamReviewPayload,
  MockExamType,
  QuestionAttemptFeedback,
  QuestionOptionKey,
  StudyProgressEntry,
} from "@/types/domain";
import type { ActionResult } from "./schedule-timer-actions";

async function getAuthedClient() {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    throw new Error("Sessão expirada ou usuário não autenticado.");
  }
  return { supabase, user };
}

export async function markLessonStudiedAction(
  lessonId: string
): Promise<ActionResult<StudyProgressEntry>> {
  try {
    const { supabase } = await getAuthedClient();
    const { data, error } = await supabase.rpc("mark_lesson_studied", {
      p_lesson_id: lessonId,
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true, data: data as StudyProgressEntry };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao registrar estudo da aula.",
    };
  }
}

export async function submitLessonQuestionAttemptAction(params: {
  questionId: string;
  selectedOption: QuestionOptionKey;
  elapsedSeconds?: number;
  lessonId?: string | null;
}): Promise<ActionResult<QuestionAttemptFeedback>> {
  try {
    const { supabase } = await getAuthedClient();
    const { data, error } = await supabase.rpc("submit_question_attempt", {
      p_question_id: params.questionId,
      p_selected_option: params.selectedOption,
      p_elapsed_seconds: Math.max(0, Math.round(params.elapsedSeconds ?? 0)),
      p_lesson_id: params.lessonId ?? null,
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true, data: data as QuestionAttemptFeedback };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao validar questão no servidor.",
    };
  }
}

export async function startDailyMockExamAction(params: {
  subjectCode: DisciplineCode | null;
  examType: MockExamType;
  questionCount: number;
  difficulty: MockExamDifficultyFilter;
  topicSlug?: string | null;
  examDateKey?: string;
}): Promise<ActionResult<{ exam: MockExam; questions: MockExamQuestionItem[] }>> {
  try {
    const { supabase } = await getAuthedClient();
    const { data, error } = await supabase.rpc("start_mock_exam", {
      p_subject_code: params.subjectCode ?? null,
      p_exam_type: params.examType,
      p_question_count: params.questionCount,
      p_difficulty: params.difficulty,
      p_topic_slug: params.topicSlug ?? null,
      p_exam_date: params.examDateKey ?? new Date().toISOString().slice(0, 10),
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return {
      ok: true,
      data: data as { exam: MockExam; questions: MockExamQuestionItem[] },
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao iniciar simulado diário.",
    };
  }
}

export async function submitDailyMockExamAction(params: {
  mockExamId: string;
  answers: Array<{
    question_id: string;
    selected_option: QuestionOptionKey;
    elapsed_seconds: number;
  }>;
  durationSeconds: number;
}): Promise<ActionResult<MockExamReviewPayload>> {
  try {
    const { supabase } = await getAuthedClient();
    const { data, error } = await supabase.rpc("submit_mock_exam", {
      p_mock_exam_id: params.mockExamId,
      p_answers: params.answers,
      p_duration_seconds: Math.max(0, Math.round(params.durationSeconds)),
    });
    if (error) throw new Error(error.message);
    notifyWorkspaceRefresh();
    return { ok: true, data: data as MockExamReviewPayload };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao corrigir simulado no servidor.",
    };
  }
}

export async function getMockExamReviewAction(
  mockExamId: string
): Promise<ActionResult<MockExamReviewPayload>> {
  try {
    const { supabase } = await getAuthedClient();
    const { data, error } = await supabase.rpc("get_mock_exam_review", {
      p_mock_exam_id: mockExamId,
    });
    if (error) throw new Error(error.message);
    return { ok: true, data: data as MockExamReviewPayload };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Erro ao carregar gabarito comentado.",
    };
  }
}
