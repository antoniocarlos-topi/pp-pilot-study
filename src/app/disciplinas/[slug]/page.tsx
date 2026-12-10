import React from "react";
import { notFound } from "next/navigation";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { DisciplineDetailClient } from "@/components/DisciplinesClient";

export default async function DisciplineDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <AuthenticatedShell>
      {(snapshot) => {
        const disc = snapshot.disciplines.find((d) => d.slug === slug);
        if (!disc) {
          notFound();
        }
        return <DisciplineDetailClient snapshot={snapshot} discipline={disc} />;
      }}
    </AuthenticatedShell>
  );
}
