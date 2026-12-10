import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { DisciplinesIndexClient } from "@/components/DisciplinesClient";

export default async function DisciplinasPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <DisciplinesIndexClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
