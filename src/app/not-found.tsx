import React from "react";
import { Button, Eyebrow } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="flex min-h-[80svh] items-center justify-center px-6 pt-24 pb-16">
      <div className="veyra-glass-shell veyra-lg-vessel max-w-lg rounded-[28px] px-8 py-12 text-center">
        <span className="veyra-lg-prism-rim" aria-hidden="true" />
        <span className="veyra-lg-top-lip" aria-hidden="true" />
        <div className="relative z-10">
        <Eyebrow>404 · Page Not Found</Eyebrow>
        <h1
          className="mt-3 text-4xl text-[#F4EFE3]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          This path doesn’t converge here.
        </h1>
        <p className="mt-3 text-sm text-[#C8C2B4]">
          The page or verification link you requested could not be found.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button href="/">Return home</Button>
          <Button href="/join" variant="ghost">
            Claim your founding card
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}
