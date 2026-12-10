import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { ReportsClient } from "@/components/ReportsClient";

export default async function RelatoriosPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <ReportsClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
