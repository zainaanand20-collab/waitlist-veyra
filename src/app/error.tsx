"use client";

import React from "react";
import { Button, Eyebrow } from "@/components/ui/primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[80svh] items-center justify-center px-6 pt-24 pb-16">
      <div className="veyra-glass-shell veyra-glass-teal-strong max-w-lg rounded-[28px] border border-[#E89A86]/35 p-8 text-center">
        <Eyebrow tone="gold">Unexpected Error</Eyebrow>
        <h1
          className="mt-3 text-3xl text-[#F4EFE3]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Something interrupted the experience.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#C8C2B4]">
          {error.message || "We hit an unexpected issue rendering this view. Your saved draft data remains safe in local demo storage."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button href="/" variant="ghost">
            Return home
          </Button>
        </div>
      </div>
    </div>
  );
}
