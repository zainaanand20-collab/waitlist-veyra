import React, { Suspense } from "react";
import { JoinWizard } from "@/components/onboarding/JoinWizard";
import { LoadingState } from "@/components/ui/primitives";

export default function JoinPage() {
  return (
    <Suspense fallback={<LoadingState label="Preparing waitlist…" />}>
      <JoinWizard />
    </Suspense>
  );
}
