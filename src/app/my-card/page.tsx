import React, { Suspense } from "react";
import { MyCardClient } from "@/components/card/MyCardClient";
import { LoadingState } from "@/components/ui/primitives";

export default function MyCardPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading card view…" />}>
      <MyCardClient />
    </Suspense>
  );
}
