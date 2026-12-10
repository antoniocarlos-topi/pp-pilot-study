"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { DisciplineDetailClient } from "@/components/DisciplinesClient";

export function DisciplineSlugView() {
  const params = useParams<{ slug: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  return (
    <AuthenticatedShell>
      {(snapshot) => {
        const disc = snapshot.disciplines.find((d) => d.slug === slug);
        if (!disc) {
          return (
            <div className="rounded-xl border border-slate-800 bg-[#0c1322] p-6 space-y-3 text-sm">
              <h1 className="text-lg font-semibold text-white">Disciplina não encontrada</h1>
              <p className="text-slate-400">
                Não foi possível localizar a disciplina solicitada neste workspace.
              </p>
              <Link
                href="/disciplinas"
                className="inline-flex rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Voltar para Disciplinas
              </Link>
            </div>
          );
        }
        return <DisciplineDetailClient snapshot={snapshot} discipline={disc} />;
      }}
    </AuthenticatedShell>
  );
}
