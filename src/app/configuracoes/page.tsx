import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { SettingsClient } from "@/components/SettingsClient";

export default async function ConfiguracoesPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <SettingsClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
