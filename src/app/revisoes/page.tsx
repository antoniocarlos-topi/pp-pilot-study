"use client";

import React from "react";
import { AuthenticatedShell } from "@/components/AuthenticatedShell";
import { ReviewsClient } from "@/components/ReviewsClient";

export default function RevisoesPage() {
  return (
    <AuthenticatedShell>
      {(snapshot) => <ReviewsClient snapshot={snapshot} />}
    </AuthenticatedShell>
  );
}
