export type DisciplineCode = "REG" | "TV" | "CTA" | "MET" | "NAV";

export type ValidationStatus =
  | "confirmed_official"
  | "complementary"
  | "pending_validation";

export type LearningStatus =
  | "not_started"
  | "planned"
  | "studying"
  | "studied"
  | "reviewing"
  | "needs_reinforcement"
  | "mastered";

export type ConfidenceLevel = "unknown" | "low" | "moderate" | "high";

export type ActivityType =
  | "theory_study"
  | "reading"
  | "video_lesson"
  | "notes_summary"
  | "aero_questions"
  | "aero_mock_exam"
  | "review"
  | "break";

export type ActivityStatus =
  | "pending"
  | "in_progress"
  | "completed"
  | "skipped"
  | "rescheduled"
  | "cancelled";

export type SessionStatus = "running" | "paused" | "completed" | "cancelled";

export type SessionEventType =
  | "start"
  | "pause"
  | "resume"
  | "complete"
  | "reset"
  | "cancel"
  | "manual_adjust";

export type EvaluationType =
  | "aero_discipline_test"
  | "aero_topic_questions"
  | "aero_full_exam_section"
  | "historical_reference";

export type MaterialType =
  | "book"
  | "pdf"
  | "video_link"
  | "website"
  | "personal_note"
  | "complementary";

export type ReviewStatus = "pending" | "completed" | "rescheduled" | "cancelled";

export type CreditMovementType = "credit_add" | "credit_use" | "adjustment";

export type SundayIntensity = "light" | "moderate" | "off";

export type ScheduleMode = "guided_weekly" | "adaptive";

export type QuestionOptionKey = "A" | "B" | "C" | "D";

export type QuestionDifficulty = "easy" | "medium" | "hard";

export type MockExamType =
  | "daily_subject"
  | "saturday_mixed"
  | "sunday_recovery"
  | "topic_practice"
  | "custom";

export type MockExamDifficultyFilter = "all" | "easy" | "medium" | "hard";

export interface AlgorithmWeights {
  insufficient_performance: number; // default 30
  review_urgency: number; // default 25
  error_recurrence: number; // default 15
  uncovered_content: number; // default 15
  manual_priority: number; // default 10
  days_without_contact: number; // default 5
}

export interface ReadinessWeights {
  balanced_recent: number; // default 40
  full_exams: number; // default 20
  mastery_coverage: number; // default 15
  consistency: number; // default 15
  review_retention: number; // default 10
}

export interface ReadinessBand {
  key: "initial" | "developing" | "good" | "advanced";
  label: string;
  min: number;
  max: number;
}

export interface StudentProfile {
  id: string;
  full_name: string;
  goal_description: string;
  exam_date: string | null;
  initial_horizon_days: number;
  timezone: string;
  aero_simulados_url: string | null;
  target_readiness_score: number;
  notifications_enabled: boolean;
  appearance_theme: string;
  seed_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudyPreferences {
  user_id: string;
  daily_total_minutes: number;
  sunday_total_minutes: number;
  sunday_intensity: SundayIntensity;
  default_start_time: string; // HH:mm:ss or HH:mm
  active_weekdays: number[]; // 0=Sun .. 6=Sat
  session_minutes: number;
  short_break_minutes: number;
  long_break_minutes: number;
  long_break_every_cycles: number;
  max_subject_share_percent: number;
  schedule_mode?: ScheduleMode;
  review_intervals_days: number[];
  algorithm_weights: AlgorithmWeights;
  readiness_weights: ReadinessWeights;
  readiness_bands: ReadinessBand[];
  updated_at: string;
}

export interface SyllabusSource {
  id: string;
  user_id: string;
  title: string;
  url: string | null;
  version_or_date: string | null;
  consulted_at: string;
  is_official: boolean;
  notes: string | null;
  created_at: string;
}

export interface Discipline {
  id: string;
  user_id: string;
  code: DisciplineCode;
  slug: string;
  name: string;
  description: string | null;
  manual_priority_weight: number;
  is_initial_highest_priority: boolean;
  books_completed: boolean;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SyllabusModule {
  id: string;
  user_id: string;
  discipline_id: string;
  source_id: string | null;
  title: string;
  description: string | null;
  validation_status: ValidationStatus;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SyllabusTopic {
  id: string;
  user_id: string;
  discipline_id: string;
  module_id: string;
  parent_topic_id: string | null;
  source_id: string | null;
  title: string;
  description: string | null;
  validation_status: ValidationStatus;
  learning_status: LearningStatus;
  estimated_mastery: number | null;
  confidence_level: ConfidenceLevel;
  accumulated_study_seconds: number;
  first_studied_at: string | null;
  last_studied_at: string | null;
  last_reviewed_at: string | null;
  next_review_at: string | null;
  total_errors: number;
  recent_accuracy: number | null;
  historical_accuracy: number | null;
  recommended_next_action: string | null;
  sort_order: number;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: string;
  user_id: string;
  discipline_id: string | null;
  module_id: string | null;
  topic_id: string | null;
  title: string;
  material_type: MaterialType;
  author_or_origin: string | null;
  url: string | null;
  file_path?: string | null;
  file_name: string | null;
  file_size_bytes: number | null;
  file_mime_type: string | null;
  notes: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SchedulePlan {
  id: string;
  user_id: string;
  plan_date_start: string;
  plan_date_end: string;
  version_number: number;
  algorithm_version: string;
  weights_snapshot: AlgorithmWeights;
  priorities_snapshot: Record<string, unknown>;
  generation_summary: string | null;
  is_active: boolean;
  created_at: string;
}

export interface ScheduleActivity {
  id: string;
  user_id: string;
  plan_id: string | null;
  discipline_id: string | null;
  module_id: string | null;
  topic_id: string | null;
  material_id: string | null;
  activity_date: string; // YYYY-MM-DD in student timezone
  start_time: string; // ISO timestamptz
  end_time: string; // ISO timestamptz
  planned_minutes: number;
  activity_type: ActivityType;
  status: ActivityStatus;
  title: string;
  objective_instruction: string | null;
  priority_reason: string | null;
  is_intentional_overlap: boolean;
  original_activity_id: string | null;
  change_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  activity_id: string | null;
  discipline_id: string | null;
  topic_id: string | null;
  session_type: ActivityType;
  is_break: boolean;
  status: SessionStatus;
  started_at: string;
  last_resumed_at: string | null;
  ended_at: string | null;
  accumulated_effective_seconds: number;
  accumulated_pause_seconds: number;
  planned_seconds: number;
  manual_adjustment_seconds: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface SessionEvent {
  id: string;
  user_id: string;
  session_id: string;
  event_type: SessionEventType;
  event_at: string;
  delta_seconds: number;
  reason: string | null;
  created_at: string;
}

export interface FullMockExam {
  id: string;
  user_id: string;
  source_platform: string;
  exam_title: string;
  occurred_at: string;
  total_questions: number;
  total_correct: number;
  total_wrong: number;
  percentage: number;
  duration_minutes: number | null;
  notes: string | null;
  difficulties: string | null;
  created_at: string;
}

export interface Evaluation {
  id: string;
  user_id: string;
  full_mock_exam_id: string | null;
  discipline_id: string;
  module_id: string | null;
  topic_id: string | null;
  evaluation_type: EvaluationType;
  source_platform: string;
  occurred_at: string | null;
  is_date_unknown: boolean;
  is_historical_reference: boolean;
  is_approximate: boolean;
  approximate_context: string | null;
  total_questions: number | null;
  correct_answers: number | null;
  wrong_answers: number | null;
  percentage: number;
  duration_minutes: number | null;
  notes: string | null;
  difficulties: string | null;
  created_at: string;
  updated_at: string;
}

export interface AeroCreditMovement {
  id: string;
  user_id: string;
  movement_type: CreditMovementType;
  amount: number;
  balance_after: number;
  occurred_at: string;
  description: string;
  evaluation_id: string | null;
  full_mock_exam_id: string | null;
  created_at: string;
}

export interface ReviewItem {
  id: string;
  user_id: string;
  discipline_id: string;
  topic_id: string;
  scheduled_for: string; // YYYY-MM-DD
  interval_days: number;
  step_index: number;
  status: ReviewStatus;
  reason: string;
  completed_at: string | null;
  accuracy_percentage: number | null;
  questions_count: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewHistoryEntry {
  id: string;
  user_id: string;
  review_id: string;
  topic_id: string;
  action: "scheduled" | "completed" | "rescheduled" | "cancelled" | "interval_adjusted";
  previous_date: string | null;
  new_date: string | null;
  previous_interval_days: number | null;
  new_interval_days: number | null;
  accuracy_percentage: number | null;
  notes: string | null;
  created_at: string;
}

export interface WeeklyAdaptation {
  id: string;
  user_id: string;
  week_start: string;
  week_end: string;
  most_improved_discipline_id: string | null;
  lowest_discipline_id: string | null;
  planned_minutes: number;
  completed_minutes: number;
  adherence_percent: number;
  analysis_payload: Record<string, unknown>;
  recommendations: string[];
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  target_type: "readiness_score" | "discipline_accuracy" | "weekly_hours" | "exam_date";
  discipline_id: string | null;
  target_value: number;
  target_date: string | null;
  status: "active" | "achieved" | "archived";
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  entity_type: string;
  entity_id: string | null;
  action: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  reason: string | null;
  created_at: string;
}

export interface DailyStudyPlanRule {
  id: string;
  weekday: number; // 0=Dom .. 6=Sab
  weekday_label: string;
  subject_code: DisciplineCode | null;
  focus_title: string;
  exam_mode: "subject" | "mixed" | "recovery";
  requires_mock_exam: boolean;
  recommended_question_count: number;
  description: string;
}

export interface LessonDefinition {
  term: string;
  definition: string;
}

export interface LessonSolvedExample {
  title: string;
  statement: string;
  formula: string;
  units: string;
  substitution: string;
  result: string;
  verification: string;
  notes?: string;
}

export interface Lesson {
  id: string;
  slug: string;
  subject_code: DisciplineCode;
  module_title: string;
  topic_title: string;
  official_reference: string;
  is_complementary: boolean;
  is_calculation: boolean;
  difficulty: QuestionDifficulty;
  estimated_minutes: number;
  order_index: number;
  summary: string;
  content_markdown: string;
  definitions: LessonDefinition[];
  diagram_key: string | null;
  solved_examples: LessonSolvedExample[];
  key_takeaways: string[];
  created_at: string;
}

export interface QuestionPublic {
  id: string;
  subject_code: DisciplineCode;
  lesson_id: string | null;
  topic_slug: string;
  topic_title: string;
  statement: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  difficulty: QuestionDifficulty;
  source: string;
  is_calculation: boolean;
  is_active: boolean;
  created_at: string;
}

export interface StepByStepSolution {
  formula: string;
  units: string;
  substitution: string;
  result: string;
  verification: string;
}

export interface QuestionAttemptFeedback {
  question_id: string;
  selected_option: QuestionOptionKey;
  is_correct: boolean;
  correct_option: QuestionOptionKey;
  explanation: string;
  option_explanations: Record<QuestionOptionKey, string>;
  step_by_step_solution: StepByStepSolution | null;
  subject_code: DisciplineCode;
  topic_slug: string;
  topic_title: string;
}

export interface MockExam {
  id: string;
  user_id: string;
  exam_date: string;
  subject_code: DisciplineCode | null;
  exam_type: MockExamType;
  difficulty_filter: MockExamDifficultyFilter;
  topic_slug: string | null;
  question_count: number;
  correct_count: number;
  wrong_count: number;
  score: number;
  duration_seconds: number;
  status: "in_progress" | "completed";
  started_at: string;
  completed_at: string | null;
  created_at: string;
}

export interface MockExamQuestionItem {
  question_id: string;
  order_index: number;
  is_review_repeat: boolean;
  subject_code: DisciplineCode;
  lesson_id: string | null;
  topic_slug: string;
  topic_title: string;
  statement: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  difficulty: QuestionDifficulty;
  source: string;
  is_calculation: boolean;
}

export interface MockExamGradedItem extends MockExamQuestionItem {
  selected_option: QuestionOptionKey | null;
  is_correct: boolean;
  elapsed_seconds: number;
  correct_option: QuestionOptionKey;
  explanation: string;
  option_explanations: Record<QuestionOptionKey, string>;
  step_by_step_solution: StepByStepSolution | null;
}

export interface MockExamReviewPayload {
  exam: MockExam;
  items: MockExamGradedItem[];
  flagged_review_topics?: string[];
}

export interface QuestionAttempt {
  id: string;
  user_id: string;
  question_id: string;
  mock_exam_id: string | null;
  lesson_id: string | null;
  subject_code: DisciplineCode;
  topic_slug: string;
  topic_title: string;
  selected_option: QuestionOptionKey;
  is_correct: boolean;
  elapsed_seconds: number;
  attempted_at: string;
}

export interface StudyProgressEntry {
  id: string;
  user_id: string;
  subject_code: DisciplineCode;
  topic_slug: string;
  topic_title: string;
  status: "not_started" | "studying" | "studied" | "needs_review" | "mastered";
  mastery_level: number;
  attempts_count: number;
  correct_count: number;
  wrong_count: number;
  last_studied_at: string | null;
  updated_at: string;
}
