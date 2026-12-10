import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { CalendarClient } from "@/components/CalendarClient";

export default async function CalendarioPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <CalendarClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
