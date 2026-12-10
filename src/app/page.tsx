import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { DashboardClient } from "@/components/DashboardClient";

export default async function HomePage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <DashboardClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
