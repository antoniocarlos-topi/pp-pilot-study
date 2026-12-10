"use client";

import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { ScheduleClient } from "@/components/ScheduleClient";

export default function CronogramaPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <ScheduleClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
