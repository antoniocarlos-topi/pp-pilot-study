-- PP PILOT STUDY - Migration 006: Índices compostos para acelerar carregamento das páginas e deleções em cascata

CREATE INDEX IF NOT EXISTS idx_schedule_activities_user_status_date
  ON public.schedule_activities(user_id, status, activity_date);

CREATE INDEX IF NOT EXISTS idx_schedule_activities_topic
  ON public.schedule_activities(topic_id) WHERE topic_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_active_started
  ON public.study_sessions(user_id, status, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_evaluations_user_occurred
  ON public.evaluations(user_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_materials_user_active
  ON public.materials(user_id, created_at DESC) WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_syllabus_topics_parent
  ON public.syllabus_topics(parent_topic_id) WHERE parent_topic_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reviews_topic
  ON public.reviews(topic_id);
