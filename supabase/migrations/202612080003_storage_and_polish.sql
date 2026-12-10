-- PP PILOT STUDY - Migration 003: Storage para PDFs da Biblioteca e refinamentos

-- Adicionar coluna file_path em materials para referência a arquivos no Supabase Storage
ALTER TABLE public.materials
  ADD COLUMN IF NOT EXISTS file_path TEXT NULL;

-- Criar bucket privado 'study-materials' (limite 25 MB, apenas PDF)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'study-materials',
  'study-materials',
  FALSE,
  26214400,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Políticas RLS no Storage: cada usuário acessa apenas sua própria pasta <user_id>/...
DROP POLICY IF EXISTS "study_materials_select_own" ON storage.objects;
CREATE POLICY "study_materials_select_own"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'study-materials'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "study_materials_insert_own" ON storage.objects;
CREATE POLICY "study_materials_insert_own"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'study-materials'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "study_materials_update_own" ON storage.objects;
CREATE POLICY "study_materials_update_own"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'study-materials'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "study_materials_delete_own" ON storage.objects;
CREATE POLICY "study_materials_delete_own"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'study-materials'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Garantir no máximo uma sessão aberta (running ou paused) por usuário
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_open_session_per_user
  ON public.study_sessions(user_id)
  WHERE status IN ('running', 'paused');
