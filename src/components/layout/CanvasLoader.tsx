"use client";

import dynamic from "next/dynamic";
import React from "react";
import { FallbackStage } from "@/scene/FallbackStage";

const VeyraCanvasDynamic = dynamic(
  () => import("@/scene/VeyraCanvas").then((m) => m.VeyraCanvas),
  { ssr: false, loading: () => <FallbackStage /> }
);

export function CanvasLoader() {
  return <VeyraCanvasDynamic />;
}
