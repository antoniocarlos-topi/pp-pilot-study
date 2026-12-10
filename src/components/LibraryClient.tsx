"use client";

import React, { useMemo, useState } from "react";
import {
  Archive,
  ExternalLink,
  FileUp,
  FolderKanban,
  Pencil,
  Plus,
  RotateCcw,
} from "lucide-react";
import {
  createOrUpdateMaterialAction,
  getMaterialSignedUrlAction,
  toggleArchiveMaterialAction,
} from "@/app/actions/syllabus-materials-settings-actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDateBR } from "@/lib/timezone";
import { Badge, Card, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type { Material, MaterialType } from "@/types/domain";

const MATERIAL_TYPE_LABELS: Record<MaterialType, string> = {
  book: "Livro",
  pdf: "PDF",
  video_link: "Link de vídeo",
  website: "Site",
  personal_note: "Anotação pessoal",
  complementary: "Material complementar",
};

const MAX_PDF_BYTES = 25 * 1024 * 1024;

export function LibraryClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [filterDisc, setFilterDisc] = useState("all");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [materialType, setMaterialType] = useState<MaterialType>("book");
  const [disciplineId, setDisciplineId] = useState(snapshot.disciplines[0]?.id ?? "");
  const [topicId, setTopicId] = useState("");
  const [author, setAuthor] = useState("");
  const [url, setUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFilePath, setExistingFilePath] = useState<string | null>(null);
  const [existingFileName, setExistingFileName] = useState<string | null>(null);

  const discMap = useMemo(
    () => new Map(snapshot.disciplines.map((d) => [d.id, d])),
    [snapshot.disciplines]
  );

  const topicsForDisc = useMemo(
    () => snapshot.topics.filter((t) => t.discipline_id === disciplineId && !t.archived_at),
    [snapshot.topics, disciplineId]
  );

  const visibleMaterials = useMemo(
    () =>
      snapshot.materials.filter((m) => {
        if (!showArchived && m.archived_at) return false;
        if (filterDisc !== "all" && m.discipline_id !== filterDisc) return false;
        return true;
      }),
    [snapshot.materials, showArchived, filterDisc]
  );

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setMaterialType("book");
    setDisciplineId(snapshot.disciplines[0]?.id ?? "");
    setTopicId("");
    setAuthor("");
    setUrl("");
    setNotes("");
    setSelectedFile(null);
    setExistingFilePath(null);
    setExistingFileName(null);
  }

  function startEditing(m: Material) {
    setEditingId(m.id);
    setTitle(m.title);
    setMaterialType(m.material_type);
    setDisciplineId(m.discipline_id ?? "");
    setTopicId(m.topic_id ?? "");
    setAuthor(m.author_or_origin ?? "");
    setUrl(m.url ?? "");
    setNotes(m.notes ?? "");
    setSelectedFile(null);
    setExistingFilePath(m.file_path ?? null);
    setExistingFileName(m.file_name ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleOpenPdf(materialId: string) {
    setBusy(true);
    const res = await getMaterialSignedUrlAction(materialId);
    setBusy(false);
    if (!res.ok || !res.data?.signedUrl) {
      setFeedback({ kind: "error", message: res.error ?? "Erro ao abrir PDF." });
      return;
    }
    window.open(res.data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      let filePath = existingFilePath;
      let fileName = existingFileName;
      let fileSizeBytes: number | null = null;
      let fileMimeType: string | null = null;

      if (selectedFile) {
        if (selectedFile.type !== "application/pdf") {
          throw new Error("Apenas arquivos no formato PDF são permitidos.");
        }
        if (selectedFile.size > MAX_PDF_BYTES) {
          throw new Error("O arquivo excede o limite máximo de 25 MB.");
        }

        const supabase = createSupabaseBrowserClient();
        const objectPath = `${snapshot.userId}/${crypto.randomUUID()}.pdf`;
        const { error: upErr } = await supabase.storage
          .from("study-materials")
          .upload(objectPath, selectedFile, {
            contentType: "application/pdf",
            upsert: false,
          });
        if (upErr) {
          throw new Error(`Falha no upload do PDF: ${upErr.message}`);
        }
        filePath = objectPath;
        fileName = selectedFile.name;
        fileSizeBytes = selectedFile.size;
        fileMimeType = selectedFile.type;
      }

      const res = await createOrUpdateMaterialAction(
        {
          title,
          material_type: materialType,
          discipline_id: disciplineId || null,
          topic_id: topicId || null,
          author_or_origin: author || null,
          url: url || null,
          file_path: filePath,
          file_name: fileName,
          file_size_bytes: fileSizeBytes,
          file_mime_type: fileMimeType,
          notes: notes || null,
        },
        editingId ?? undefined
      );

      if (!res.ok) {
        throw new Error(res.error ?? "Erro ao salvar material.");
      }

      resetForm();
      setFeedback({
        kind: "success",
        message: editingId
          ? "Material atualizado na biblioteca."
          : "Material cadastrado na biblioteca.",
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message: err instanceof Error ? err.message : "Erro ao salvar material.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Biblioteca de Materiais de Estudo
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Organize seus livros, PDFs pessoais (até 25 MB), vídeos, sites confiáveis e anotações.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Mostrar arquivados
        </label>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Formulário Criar / Editar */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white">
            {editingId ? "Editar Material" : "Cadastrar Novo Material"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white underline"
            >
              Cancelar edição
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-300 mb-1">Título</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Livro de Regulamentos de Tráfego Aéreo"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Tipo</label>
              <select
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value as MaterialType)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              >
                {Object.entries(MATERIAL_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Autor ou origem</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex: Titus Roos / ANAC"
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                <option value="">Geral</option>
                {snapshot.disciplines.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} — {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Assunto relacionado</label>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              >
                <option value="">Nenhum assunto específico</option>
                {topicsForDisc.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">URL / Link externo</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              />
            </div>
          </div>

          {materialType === "pdf" && (
            <div className="rounded-lg border border-slate-800 bg-[#080e1b] p-3">
              <label className="block text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileUp className="h-3.5 w-3.5 text-cyan-300" />
                Anexar PDF pessoal (opcional, máx. 25 MB)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-blue-600/25 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-cyan-200"
              />
              {existingFileName && !selectedFile && (
                <p className="mt-1 text-[11px] text-slate-400">
                  Arquivo atual anexado: {existingFileName}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-slate-300 mb-1">Observações</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Capítulos prioritários, páginas ou anotações"
              className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            {editingId ? "Atualizar material" : "Salvar material"}
          </button>
        </form>
      </Card>

      {/* Filtro e Lista */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-cyan-300" />
            Materiais Cadastrados ({visibleMaterials.length})
          </h2>
          <select
            value={filterDisc}
            onChange={(e) => setFilterDisc(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#070b14] px-3 py-1.5 text-xs text-white"
          >
            <option value="all">Todas as disciplinas</option>
            {snapshot.disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </div>

        {visibleMaterials.length === 0 ? (
          <EmptyState
            title="Nenhum material cadastrado"
            description="Cadastre aqui os livros que você já utilizou, links de aulas e suas anotações para associá-los ao cronograma."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleMaterials.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-800 bg-[#080e1b] p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="blue">{MATERIAL_TYPE_LABELS[m.material_type]}</Badge>
                      {m.discipline_id && (
                        <Badge tone="cyan">{discMap.get(m.discipline_id)?.code ?? "-"}</Badge>
                      )}
                      {m.archived_at && <Badge tone="red">Arquivado</Badge>}
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-white">{m.title}</h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => startEditing(m)}
                      className="rounded-md border border-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-800"
                      title="Editar material"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleArchiveMaterialAction(m.id, !m.archived_at)}
                      className="rounded-md border border-slate-700 px-2 py-1 text-slate-300 hover:bg-slate-800"
                      title={m.archived_at ? "Restaurar" : "Arquivar"}
                    >
                      {m.archived_at ? (
                        <RotateCcw className="h-3.5 w-3.5" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {m.author_or_origin && (
                  <div className="text-slate-400">Origem: {m.author_or_origin}</div>
                )}
                {m.notes && <p className="text-slate-300">{m.notes}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                  <span>Cadastrado em {formatDateBR(m.created_at, snapshot.profile.timezone)}</span>
                  <div className="flex items-center gap-3">
                    {m.file_path && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleOpenPdf(m.id)}
                        className="inline-flex items-center gap-1 text-emerald-300 hover:underline"
                      >
                        Abrir PDF ({m.file_name ?? "arquivo"}) <ExternalLink className="h-3 w-3" />
                      </button>
                    )}
                    {m.url && (
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                      >
                        Abrir link <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
