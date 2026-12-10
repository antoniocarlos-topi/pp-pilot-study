import React from "react";
import { INITIAL_DISCIPLINES_SEED } from "@/data/anac-syllabus-seed";
import { DisciplineSlugView } from "@/components/DisciplineSlugView";

export function generateStaticParams() {
  return INITIAL_DISCIPLINES_SEED.map((d) => ({ slug: d.slug }));
}

export default function DisciplineDetailPage() {
  return <DisciplineSlugView />;
}
