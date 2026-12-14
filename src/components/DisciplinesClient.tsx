"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, BookOpen, ChevronDown, ChevronRight, ExternalLink, Pencil, Play, Plus, RefreshCw, RotateCcw, Search } from "lucide-react";
import { startSessionAction } from "@/app/actions/schedule-timer-actions";
import {
  createModuleAction,
  createTopicAction,
  syncOfficialSyllabusAction,
  toggleArchiveModuleAction,
  updateModuleAction,
  updateTopicAction,
} from "@/app/actions/syllabus-materials-settings-actions";
import { aggregateEvaluations } from "@/domain/evaluations-engine";
import { formatDateBR, formatDurationMinutes } from "@/lib/timezone";
import { Badge, Card, EmptyState, StatusBanner } from "@/components/ui/primitives";
import type { WorkspaceSnapshot } from "@/services/workspace-data";
import type {
  Discipline,
  LearningStatus,
  SyllabusModule,
  SyllabusTopic,
  ValidationStatus,
} from "@/types/domain";

const LEARNING_LABELS: Record<LearningStatus, { label: string; tone: "neutral" | "blue" | "cyan" | "green" | "amber" | "red" }> = {
  not_started: { label: "Não iniciado", tone: "neutral" },
  planned: { label: "Planejado", tone: "blue" },
  studying: { label: "Em estudo", tone: "cyan" },
  studied: { label: "Estudado", tone: "blue" },
  reviewing: { label: "Em revisão", tone: "amber" },
  needs_reinforcement: { label: "Necessita reforço", tone: "red" },
  mastered: { label: "Dominado", tone: "green" },
};

const VALIDATION_BADGE: Record<ValidationStatus, { label: string; tone: "green" | "cyan" | "amber" }> = {
  confirmed_official: { label: "Confirmado em fonte oficial", tone: "green" },
  complementary: { label: "Sugestão complementar", tone: "cyan" },
  pending_validation: { label: "Pendente de validação no Apêndice D", tone: "amber" },
};

export function DisciplinesIndexClient({ snapshot }: { snapshot: WorkspaceSnapshot }) {
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const agg = useMemo(
    () =>
      aggregateEvaluations(
        snapshot.disciplines,
        snapshot.evaluations,
        snapshot.fullMockExams
      ),
    [snapshot]
  );

  async function handleSyncOfficial() {
    setSyncBusy(true);
    setSyncMsg(null);
    const res = await syncOfficialSyllabusAction();
    setSyncBusy(false);
    if (!res.ok) {
      setSyncMsg({ kind: "error", message: res.error ?? "Erro ao sincronizar grade." });
    } else if (res.data) {
      const { addedModules, addedTopics } = res.data;
      setSyncMsg({
        kind: "success",
        message:
          addedModules === 0 && addedTopics === 0
            ? "Grade curricular já está 100% atualizada com a IS 00-003H / Portaria 9.592/SPL."
            : `Grade sincronizada sem duplicatas: +${addedModules} módulos e +${addedTopics} assuntos adicionados.`,
      });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Disciplinas e Conteúdo Programático (PP ANAC)
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            As 5 matérias oficiais do exame PPA (IS 00-003H / Portaria 9.592/SPL). Leitura concluída dos livros não equivale a domínio — o domínio considera evidências e revisões.
          </p>
        </div>
        <button
          type="button"
          disabled={syncBusy}
          onClick={handleSyncOfficial}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${syncBusy ? "animate-spin" : ""}`} />
          {syncBusy ? "Sincronizando..." : "Sincronizar Grade Oficial ANAC"}
        </button>
      </div>

      {syncMsg && (
        <StatusBanner
          kind={syncMsg.kind}
          message={syncMsg.message}
          onDismiss={() => setSyncMsg(null)}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {snapshot.disciplines.map((d) => {
          const discModules = snapshot.modules.filter(
            (m) => m.discipline_id === d.id && !m.archived_at
          );
          const discTopics = snapshot.topics.filter(
            (t) => t.discipline_id === d.id && !t.archived_at
          );
          const stat = agg.byDiscipline[d.id];
          const studiedMinutes = Math.round(
            discTopics.reduce((s, t) => s + t.accumulated_study_seconds, 0) / 60
          );

          return (
            <Card key={d.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone="blue">{d.code}</Badge>
                  {d.is_initial_highest_priority && (
                    <Badge tone="amber">Prioridade inicial elevada</Badge>
                  )}
                </div>
                <h2 className="text-base font-bold text-white">{d.name}</h2>
                <p className="text-xs text-slate-400">{d.description}</p>
              </div>

              <div className="space-y-2 border-t border-slate-800 pt-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Módulos / Assuntos:</span>
                  <span className="font-mono text-slate-200">
                    {discModules.length} mód. • {discTopics.length} itens
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tempo acumulado:</span>
                  <span className="font-mono text-slate-200">
                    {formatDurationMinutes(studiedMinutes)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Desempenho recente:</span>
                  <span className="font-mono text-cyan-300">
                    {stat?.recentWeightedAccuracy !== null && stat?.recentWeightedAccuracy !== undefined
                      ? `${stat.recentWeightedAccuracy.toFixed(1)}% (${stat.totalQuestions}q)`
                      : stat?.historicalReferenceAccuracy !== null &&
                        stat?.historicalReferenceAccuracy !== undefined
                      ? `${stat.historicalReferenceAccuracy.toFixed(0)}% (histórico${stat.hasApproximateHistorical ? " aprox." : ""})`
                      : "Sem avaliações"}
                  </span>
                </div>

                <Link
                  href={`/disciplinas/${d.slug}`}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600/20 border border-blue-500/40 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-blue-600/30"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Abrir módulos e assuntos
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Fontes Oficiais Registradas (Item 3.1) */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-2">
          Fontes do Conteúdo Programático Registradas
        </h2>
        <p className="text-xs text-slate-400 mb-3">
          Diferenciação explícita entre normas oficiais da ANAC verificadas e tópicos didáticos marcados como pendentes de validação.
        </p>
        <div className="space-y-2.5">
          {snapshot.sources.map((src) => (
            <div
              key={src.id}
              className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 text-xs space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-100">{src.title}</span>
                <Badge tone={src.is_official ? "green" : "cyan"}>
                  {src.is_official ? "Fonte Oficial" : "Complementar"}
                </Badge>
              </div>
              <p className="text-slate-400">
                Versão: {src.version_or_date ?? "-"} • Consultado em:{" "}
                {formatDateBR(src.consulted_at, snapshot.profile.timezone)}
              </p>
              {src.notes && <p className="text-slate-300">{src.notes}</p>}
              {src.url && (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                >
                  {src.url} <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function DisciplineDetailClient({
  snapshot,
  discipline,
}: {
  snapshot: WorkspaceSnapshot;
  discipline: Discipline;
}) {
  const [showArchived, setShowArchived] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  const [newModTitle, setNewModTitle] = useState("");
  const [newModValidation, setNewModValidation] = useState<ValidationStatus>("complementary");

  const [newTopicModuleId, setNewTopicModuleId] = useState("");
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newTopicValidation, setNewTopicValidation] = useState<ValidationStatus>("complementary");

  const [editingMod, setEditingMod] = useState<SyllabusModule | null>(null);
  const [modTitleEdit, setModTitleEdit] = useState("");
  const [modDescEdit, setModDescEdit] = useState("");
  const [modValEdit, setModValEdit] = useState<ValidationStatus>("pending_validation");

  const [editingTopic, setEditingTopic] = useState<SyllabusTopic | null>(null);
  const [topicTitleEdit, setTopicTitleEdit] = useState("");
  const [topicDescEdit, setTopicDescEdit] = useState("");
  const [topicNextActionEdit, setTopicNextActionEdit] = useState("");
  const [topicStatusEdit, setTopicStatusEdit] = useState<LearningStatus>("not_started");

  const [addingSubTo, setAddingSubTo] = useState<SyllabusTopic | null>(null);
  const [subTitle, setSubTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LearningStatus | "all">("all");
  const [collapsedModIds, setCollapsedModIds] = useState<Record<string, boolean>>({});

  const modules = snapshot.modules.filter(
    (m) => m.discipline_id === discipline.id && (showArchived || !m.archived_at)
  );
  const topics = snapshot.topics.filter(
    (t) => t.discipline_id === discipline.id && (showArchived || !t.archived_at)
  );
  const discEvals = snapshot.evaluations.filter((e) => e.discipline_id === discipline.id);
  const hasOpenSession = snapshot.sessions.some(
    (s) => s.status === "running" || s.status === "paused"
  );

  async function handleCreateModule(e: React.FormEvent) {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    setBusy(true);
    const res = await createModuleAction({
      discipline_id: discipline.id,
      title: newModTitle,
      validation_status: newModValidation,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setNewModTitle("");
      setFeedback({ kind: "success", message: "Módulo adicionado." });
    }
  }

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    const targetMod = newTopicModuleId || modules[0]?.id;
    if (!targetMod || !newTopicTitle.trim()) return;
    setBusy(true);
    const res = await createTopicAction({
      discipline_id: discipline.id,
      module_id: targetMod,
      title: newTopicTitle,
      validation_status: newTopicValidation,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setNewTopicTitle("");
      setFeedback({ kind: "success", message: "Assunto adicionado." });
    }
  }

  async function handleSaveModuleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMod) return;
    setBusy(true);
    const res = await updateModuleAction({
      moduleId: editingMod.id,
      title: modTitleEdit,
      description: modDescEdit,
      validation_status: modValEdit,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setEditingMod(null);
      setFeedback({ kind: "success", message: "Módulo atualizado." });
    }
  }

  async function handleSaveTopicEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTopic) return;
    setBusy(true);
    const res = await updateTopicAction({
      topicId: editingTopic.id,
      title: topicTitleEdit,
      description: topicDescEdit || null,
      recommended_next_action: topicNextActionEdit || null,
      learning_status: topicStatusEdit,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setEditingTopic(null);
      setFeedback({ kind: "success", message: "Assunto atualizado." });
    }
  }

  async function handleCreateSubtopic(e: React.FormEvent) {
    e.preventDefault();
    if (!addingSubTo || !subTitle.trim()) return;
    setBusy(true);
    const res = await createTopicAction({
      discipline_id: discipline.id,
      module_id: addingSubTo.module_id,
      parent_topic_id: addingSubTo.id,
      title: subTitle,
      validation_status: addingSubTo.validation_status,
    });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
    else {
      setSubTitle("");
      setAddingSubTo(null);
      setFeedback({ kind: "success", message: "Subassunto adicionado." });
    }
  }

  async function handleTopicStatus(topic: SyllabusTopic, status: LearningStatus) {
    setBusy(true);
    const res = await updateTopicAction({ topicId: topic.id, learning_status: status });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
  }

  async function handleTopicValidation(topic: SyllabusTopic, validation: ValidationStatus) {
    setBusy(true);
    const res = await updateTopicAction({ topicId: topic.id, validation_status: validation });
    setBusy(false);
    if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/disciplinas" className="text-xs text-cyan-300 hover:underline">
            ← Voltar para as 5 disciplinas
          </Link>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold text-white">
            {discipline.code} — {discipline.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">{discipline.description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/aulas?materia=${discipline.code}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Abrir Aulas &amp; Exercícios de {discipline.code}
          </Link>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            Mostrar itens arquivados
          </label>
        </div>
      </div>

      {feedback && (
        <StatusBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Formulários de adição de Módulo e Assunto */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">Adicionar Módulo</h2>
          <form onSubmit={handleCreateModule} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              placeholder="Nome do módulo"
              value={newModTitle}
              onChange={(e) => setNewModTitle(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
            />
            <select
              value={newModValidation}
              onChange={(e) => setNewModValidation(e.target.value as ValidationStatus)}
              className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-xs text-white"
            >
              <option value="confirmed_official">Confirmado oficial</option>
              <option value="complementary">Complementar</option>
              <option value="pending_validation">Pendente validação</option>
            </select>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" /> Módulo
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold text-white mb-3">Adicionar Assunto</h2>
          <form onSubmit={handleCreateTopic} className="flex flex-col sm:flex-row gap-2">
            <select
              value={newTopicModuleId || modules[0]?.id || ""}
              onChange={(e) => setNewTopicModuleId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-xs text-white"
            >
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Nome do assunto"
              value={newTopicTitle}
              onChange={(e) => setNewTopicTitle(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-xs text-white"
            />
            <select
              value={newTopicValidation}
              onChange={(e) => setNewTopicValidation(e.target.value as ValidationStatus)}
              className="rounded-lg border border-slate-700 bg-[#070b14] px-2.5 py-2 text-xs text-white"
            >
              <option value="confirmed_official">Oficial</option>
              <option value="complementary">Complementar</option>
              <option value="pending_validation">Pendente</option>
            </select>
            <button
              type="submit"
              disabled={busy || modules.length === 0}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Plus className="h-3.5 w-3.5" /> Assunto
            </button>
          </form>
        </Card>
      </div>

      {/* Barra de busca e filtros por status */}
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar assunto, descrição ou subassunto..."
            className="w-full rounded-lg border border-slate-700 bg-[#0c1322] pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrar por status de aprendizagem"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LearningStatus | "all")}
            className="rounded-lg border border-slate-700 bg-[#0c1322] px-2.5 py-2 text-xs text-white"
          >
            <option value="all">Todos os status</option>
            {Object.entries(LEARNING_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const allCollapsed = modules.every((m) => collapsedModIds[m.id]);
              if (allCollapsed) {
                setCollapsedModIds({});
              } else {
                const next: Record<string, boolean> = {};
                modules.forEach((m) => {
                  next[m.id] = true;
                });
                setCollapsedModIds(next);
              }
            }}
            className="rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
          >
            {modules.every((m) => collapsedModIds[m.id]) ? "Expandir todos" : "Recolher todos"}
          </button>
        </div>
      </div>

      {/* Lista hierárquica */}
      {modules.length === 0 ? (
        <EmptyState
          title="Nenhum módulo ativo"
          description="Adicione um módulo acima para organizar o conteúdo desta disciplina."
        />
      ) : (
        <div className="space-y-4">
          {modules.map((mod) => {
            const allModTopics = topics.filter(
              (t) => t.module_id === mod.id && t.parent_topic_id === null
            );
            const q = searchQuery.trim().toLowerCase();
            const modTopics = allModTopics.filter((topic) => {
              const subtopics = topics.filter((s) => s.parent_topic_id === topic.id);
              const matchesStatus =
                statusFilter === "all" ||
                topic.learning_status === statusFilter ||
                subtopics.some((s) => s.learning_status === statusFilter);
              if (!matchesStatus) return false;
              if (!q) return true;
              return (
                topic.title.toLowerCase().includes(q) ||
                (topic.description ?? "").toLowerCase().includes(q) ||
                subtopics.some((s) => s.title.toLowerCase().includes(q)) ||
                mod.title.toLowerCase().includes(q)
              );
            });
            if ((q || statusFilter !== "all") && modTopics.length === 0) {
              return null;
            }
            const masteredOrStudied = allModTopics.filter(
              (t) =>
                t.learning_status === "studied" ||
                t.learning_status === "reviewing" ||
                t.learning_status === "mastered"
            ).length;
            const isCollapsed = Boolean(collapsedModIds[mod.id]) && !q && statusFilter === "all";
            const valBadge = VALIDATION_BADGE[mod.validation_status];
            return (
              <Card key={mod.id}>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedModIds((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                    }
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-cyan-300 shrink-0" />
                      )}
                      <h3 className="text-base font-semibold text-white">{mod.title}</h3>
                      <Badge tone={valBadge.tone}>{valBadge.label}</Badge>
                      <Badge tone="neutral">
                        {masteredOrStudied}/{allModTopics.length} avançados
                      </Badge>
                      {mod.archived_at && <Badge tone="red">Arquivado</Badge>}
                    </div>
                    {mod.description && (
                      <p className="text-xs text-slate-400 mt-1 pl-6">{mod.description}</p>
                    )}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditingMod(mod);
                        setModTitleEdit(mod.title);
                        setModDescEdit(mod.description ?? "");
                        setModValEdit(mod.validation_status);
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      <Pencil className="h-3 w-3" /> Editar
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        setBusy(true);
                        const res = await toggleArchiveModuleAction(mod.id, !mod.archived_at);
                        setBusy(false);
                        if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
                        else {
                          setFeedback({
                            kind: "success",
                            message: mod.archived_at ? "Módulo restaurado." : "Módulo arquivado.",
                          });
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      {mod.archived_at ? (
                        <>
                          <RotateCcw className="h-3 w-3" /> Restaurar
                        </>
                      ) : (
                        <>
                          <Archive className="h-3 w-3" /> Arquivar
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {!isCollapsed && (
                <div className="mt-3 space-y-2.5">
                  {modTopics.map((topic) => {
                    const subtopics = topics.filter((s) => s.parent_topic_id === topic.id);
                    const lBadge = LEARNING_LABELS[topic.learning_status];
                    const tVal = VALIDATION_BADGE[topic.validation_status];

                    return (
                      <div
                        key={topic.id}
                        className="rounded-lg border border-slate-800 bg-[#080e1b] p-3 space-y-2"
                      >
                        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium text-white">
                                {topic.title}
                              </span>
                              <Badge tone={lBadge.tone}>{lBadge.label}</Badge>
                              <Badge tone={tVal.tone}>{tVal.label}</Badge>
                            </div>
                            <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
                              <span>
                                Estudado:{" "}
                                {formatDurationMinutes(Math.round(topic.accumulated_study_seconds / 60))}
                              </span>
                              <span>Erros: {topic.total_errors}</span>
                              <span>
                                Domínio estimado:{" "}
                                {topic.estimated_mastery !== null
                                  ? `${topic.estimated_mastery.toFixed(0)}% (confiança ${topic.confidence_level})`
                                  : "Não estimado"}
                              </span>
                              {topic.next_review_at && (
                                <span>
                                  Próx. revisão:{" "}
                                  {formatDateBR(topic.next_review_at, snapshot.profile.timezone)}
                                </span>
                              )}
                            </div>
                            {topic.recommended_next_action && (
                              <p className="text-[11px] text-cyan-300">
                                Próxima ação: {topic.recommended_next_action}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!hasOpenSession && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  setBusy(true);
                                  const res = await startSessionAction({
                                    disciplineId: discipline.id,
                                    topicId: topic.id,
                                    sessionType: "theory_study",
                                    plannedMinutes: snapshot.preferences.session_minutes,
                                  });
                                  setBusy(false);
                                  if (!res.ok) {
                                    setFeedback({ kind: "error", message: res.error ?? "Erro ao iniciar." });
                                  } else {
                                    setFeedback({
                                      kind: "success",
                                      message: `Temporizador iniciado para "${topic.title}".`,
                                    });
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-500"
                              >
                                <Play className="h-3 w-3" /> Estudar
                              </button>
                            )}
                            <select
                              aria-label={`Estado de aprendizagem de ${topic.title}`}
                              value={topic.learning_status}
                              disabled={busy}
                              onChange={(e) =>
                                handleTopicStatus(topic, e.target.value as LearningStatus)
                              }
                              className="rounded-md border border-slate-700 bg-[#070b14] px-2 py-1 text-xs text-white"
                            >
                              {Object.entries(LEARNING_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v.label}
                                </option>
                              ))}
                            </select>

                            <select
                              aria-label={`Validação curricular de ${topic.title}`}
                              value={topic.validation_status}
                              disabled={busy}
                              onChange={(e) =>
                                handleTopicValidation(topic, e.target.value as ValidationStatus)
                              }
                              className="rounded-md border border-slate-700 bg-[#070b14] px-2 py-1 text-xs text-white"
                            >
                              <option value="confirmed_official">Confirmado oficial</option>
                              <option value="complementary">Complementar</option>
                              <option value="pending_validation">Pendente validação</option>
                            </select>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setEditingTopic(topic);
                                setTopicTitleEdit(topic.title);
                                setTopicDescEdit(topic.description ?? "");
                                setTopicNextActionEdit(topic.recommended_next_action ?? "");
                                setTopicStatusEdit(topic.learning_status);
                              }}
                              className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                              title="Editar assunto"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setAddingSubTo(topic)}
                              className="rounded-md border border-slate-700 px-2 py-1 text-xs text-cyan-300 hover:bg-slate-800"
                            >
                              + Subassunto
                            </button>

                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                setBusy(true);
                                const res = await updateTopicAction({
                                  topicId: topic.id,
                                  archived_at: topic.archived_at ? null : new Date().toISOString(),
                                });
                                setBusy(false);
                                if (!res.ok) setFeedback({ kind: "error", message: res.error ?? "Erro" });
                                else {
                                  setFeedback({
                                    kind: "success",
                                    message: topic.archived_at
                                      ? "Assunto restaurado."
                                      : "Assunto arquivado preservando o histórico.",
                                  });
                                }
                              }}
                              className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:bg-slate-800"
                            >
                              {topic.archived_at ? "Restaurar" : "Arquivar"}
                            </button>
                          </div>
                        </div>

                        {subtopics.length > 0 && (
                          <div className="pl-4 border-l border-slate-700/80 space-y-1">
                            {subtopics.map((sub) => (
                              <div
                                key={sub.id}
                                className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 py-0.5"
                              >
                                <span>• {sub.title}</span>
                                <div className="flex items-center gap-2">
                                  <Badge tone={LEARNING_LABELS[sub.learning_status].tone}>
                                    {LEARNING_LABELS[sub.learning_status].label}
                                  </Badge>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingTopic(sub);
                                      setTopicTitleEdit(sub.title);
                                      setTopicDescEdit(sub.description ?? "");
                                      setTopicNextActionEdit(sub.recommended_next_action ?? "");
                                      setTopicStatusEdit(sub.learning_status);
                                    }}
                                    className="text-[11px] text-slate-400 hover:text-white underline"
                                  >
                                    Editar
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Avaliações da disciplina */}
      <Card>
        <h2 className="text-sm font-semibold text-white mb-3">
          Avaliações e Referências Relacionadas ({discEvals.length})
        </h2>
        {discEvals.length === 0 ? (
          <p className="text-xs text-slate-400">Nenhum registro para esta disciplina ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 pr-3">Data</th>
                  <th className="py-2 pr-3">Origem / Tipo</th>
                  <th className="py-2 pr-3">Questões</th>
                  <th className="py-2 pr-3">Aproveitamento</th>
                  <th className="py-2">Observações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {discEvals.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2 pr-3 font-mono text-slate-300">
                      {ev.occurred_at && !ev.is_date_unknown
                        ? formatDateBR(ev.occurred_at, snapshot.profile.timezone)
                        : "Data desconhecida"}
                    </td>
                    <td className="py-2 pr-3">
                      {ev.source_platform}
                      {ev.is_historical_reference && (
                        <span className="ml-1.5 text-amber-300">(Ref. histórica)</span>
                      )}
                    </td>
                    <td className="py-2 pr-3 font-mono">
                      {ev.total_questions ? `${ev.correct_answers}/${ev.total_questions}` : "Não informado"}
                    </td>
                    <td className="py-2 pr-3 font-mono text-cyan-300">
                      {ev.is_approximate ? `~${ev.percentage.toFixed(0)}%` : `${ev.percentage.toFixed(1)}%`}
                    </td>
                    <td className="py-2 text-slate-400">
                      {ev.approximate_context ?? ev.notes ?? ev.difficulties ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modais de Edição Módulo / Assunto / Novo Subassunto */}
      {editingMod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveModuleEdit} className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-white">Editar Módulo</h3>
            <div>
              <label className="block text-slate-300 mb-1">Título</label>
              <input type="text" required value={modTitleEdit} onChange={(e) => setModTitleEdit(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Descrição</label>
              <input type="text" value={modDescEdit} onChange={(e) => setModDescEdit(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Validação</label>
              <select value={modValEdit} onChange={(e) => setModValEdit(e.target.value as ValidationStatus)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white">
                <option value="confirmed_official">Confirmado em fonte oficial</option>
                <option value="complementary">Complementar</option>
                <option value="pending_validation">Pendente validação</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingMod(null)} className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300">Cancelar</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleSaveTopicEdit} className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-white">Editar Assunto / Subassunto</h3>
            <div>
              <label className="block text-slate-300 mb-1">Título</label>
              <input type="text" required value={topicTitleEdit} onChange={(e) => setTopicTitleEdit(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Descrição</label>
              <input type="text" value={topicDescEdit} onChange={(e) => setTopicDescEdit(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Status de aprendizagem</label>
              <select
                value={topicStatusEdit}
                onChange={(e) => setTopicStatusEdit(e.target.value as LearningStatus)}
                className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white"
              >
                {Object.entries(LEARNING_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-300 mb-1">Próxima ação recomendada</label>
              <input type="text" value={topicNextActionEdit} onChange={(e) => setTopicNextActionEdit(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingTopic(null)} className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300">Cancelar</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {addingSubTo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
          <form onSubmit={handleCreateSubtopic} className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0c1322] p-5 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-white">
              Novo Subassunto em: {addingSubTo.title}
            </h3>
            <div>
              <label className="block text-slate-300 mb-1">Título do subassunto</label>
              <input type="text" required value={subTitle} onChange={(e) => setSubTitle(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-[#070b14] px-3 py-2 text-white" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddingSubTo(null)} className="rounded-lg border border-slate-700 px-3.5 py-2 text-slate-300">Cancelar</button>
              <button type="submit" disabled={busy} className="rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white">Adicionar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
