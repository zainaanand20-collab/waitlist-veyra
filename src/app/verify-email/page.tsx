import React, { Suspense } from "react";
import { VerifyClient } from "@/components/onboarding/VerifyClient";
import { LoadingState } from "@/components/ui/primitives";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading verification…" />}>
      <VerifyClient />
    </Suspense>
  );
}
