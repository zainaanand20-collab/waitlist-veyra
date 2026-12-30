"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, RotateCcw, WifiOff, Wifi, ShieldCheck, Copy, Check } from "lucide-react";
import { BrandLogo } from "@/design/brand-logo";
import { VEYRA_COPY } from "@/design/tokens";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import { ModalDialog, Button, StatusBadge } from "@/components/ui/primitives";
import { useDemo } from "./DemoProvider";

export function SiteFooter() {
  const {
    emails,
    inboxOpen,
    setInboxOpen,
    creditsOpen,
    setCreditsOpen,
    simulatedOffline,
    setSimulatedOffline,
    resetAllDemoData,
    notify,
  } = useDemo();
  const [demoControlsOpen, setDemoControlsOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      notify(`Copied code ${code}`);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      notify(`Code: ${code}`);
    }
  };

  return (
    <>
      {/* Organic curved convergence edge flowing cleanly into the closing basin */}
      <footer className="relative z-20 overflow-hidden bg-gradient-to-b from-transparent via-[#060E13]/82 to-[#04090C] pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto mb-12 h-px max-w-[1320px] bg-gradient-to-r from-transparent via-[#C9A96B]/22 to-transparent"
        />

        <div className="mx-auto max-w-[1440px] px-5 pb-14 sm:px-8 lg:px-14">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <BrandLogo height={22} showTagline />
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#D2CCBE]">
                {VEYRA_COPY.benefitsNote}
              </p>
              {IS_DEMO_MODE && (
                <div className="mt-5">
                  <StatusBadge tone="demo">Synthetic Demo Prototype</StatusBadge>
                </div>
              )}
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EBE0A0]">
                  Experience
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D2CCBE]">
                  <li>
                    <Link href="/#convergence" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      The Convergence
                    </Link>
                  </li>
                  <li>
                    <Link href="/#people" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      People of VEYRA
                    </Link>
                  </li>
                  <li>
                    <Link href="/#card-studio" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      Founding Card Studio
                    </Link>
                  </li>
                  <li>
                    <Link href="/join" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      Join Waitlist
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EBE0A0]">
                  Membership
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D2CCBE]">
                  <li>
                    <Link href="/my-card" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      My Card
                    </Link>
                  </li>
                  {IS_DEMO_MODE && (
                    <>
                      <li>
                        <Link
                          href="/verify/vyr_demo_p9xK4mN2qR7tW1zA8cE5hJ3u"
                          className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center"
                        >
                          Verify Sample (Valid)
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/verify/vyr_demo_revoked_X1zA4cE7hJ0mP3rS"
                          className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center"
                        >
                          Verify Sample (Revoked)
                        </Link>
                      </li>
                      <li>
                        <Link href="/admin" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                          Admin Demo
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>

              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#EBE0A0]">
                  Governance
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#D2CCBE]">
                  <li>
                    <Link href="/privacy" className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center">
                      Privacy Notice (Draft)
                    </Link>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setCreditsOpen(true)}
                      className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center cursor-pointer text-left"
                    >
                      3D Asset Credits
                    </button>
                  </li>
                  {IS_DEMO_MODE && (
                    <>
                      <li>
                        <button
                          type="button"
                          onClick={() => setInboxOpen(true)}
                          className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center cursor-pointer text-left"
                        >
                          Demo Email Inbox ({emails.length})
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => setDemoControlsOpen(true)}
                          className="hover:text-[#F4EFE3] inline-flex min-h-[34px] items-center cursor-pointer text-left"
                        >
                          Demo Controls
                        </button>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-[#F4EFE3]/10 pt-6 text-xs text-[#A9B4B8] sm:flex-row sm:items-center sm:justify-between">
            <p>
              {IS_DEMO_MODE
                ? `© ${new Date().getFullYear()} VEYRA · Founder Presentation Prototype · No live personal data collected.`
                : `© ${new Date().getFullYear()} VEYRA · All rights reserved.`}
            </p>
            <p>Waitlist membership is not professional credential verification.</p>
          </div>
        </div>
      </footer>

      {/* Simulated Email Inbox Dialog */}
      <ModalDialog
        open={inboxOpen}
        onClose={() => setInboxOpen(false)}
        title="Simulated Demo Email Inbox"
        subtitle="Preview of exact brief email templates. No real emails are sent in prototype mode."
        maxWidth="max-w-2xl"
      >
        {emails.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#D2CCBE]">
            <Mail className="mx-auto mb-3 h-7 w-7 text-[#C9A96B]/70" />
            <p>No simulated messages yet. Complete the waitlist form to inspect your 6-digit code email.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {emails.map((msg) => (
              <article
                key={msg.id}
                className="rounded-2xl border border-[#F4EFE3]/14 bg-[#0E1A20]/75 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge tone="demo">{msg.kind.replace("_", " ")}</StatusBadge>
                  <span className="text-xs text-[#A9B4B8] tabular-nums">
                    {new Date(msg.sentAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#A9B4B8]">To: {msg.to}</p>
                <h3
                  className="mt-1 text-lg text-[#F4EFE3]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {msg.subject}
                </h3>
                <p className="mt-2 text-sm text-[#F4EFE3]/90 break-all">{msg.body}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.code && (
                    <button
                      type="button"
                      onClick={() => void copyCode(msg.code!)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C9A96B]/45 bg-[#C9A96B]/14 px-4 text-xs font-semibold text-[#EBE0A0] cursor-pointer"
                    >
                      {copiedCode === msg.code ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy code {msg.code}
                    </button>
                  )}
                  {msg.actionUrl && (
                    <Link
                      href={msg.actionUrl.replace(/^https?:\/\/[^/]+/, "")}
                      onClick={() => setInboxOpen(false)}
                      className="inline-flex min-h-[40px] items-center rounded-full border border-[#3B778C]/60 bg-[#1F4A5A]/50 px-4 text-xs font-medium text-[#F4EFE3]"
                    >
                      Open private card link
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </ModalDialog>

      {/* Asset Attribution Modal (CC BY 4.0 compliance — British English!) */}
      <ModalDialog
        open={creditsOpen}
        onClose={() => setCreditsOpen(false)}
        title="3D Asset Attribution & Licences"
        subtitle="All external 3D models, HDRIs and PBR maps are locally hosted from verified official sources."
      >
        <div className="space-y-4 text-sm text-[#D2CCBE]">
          <div className="border-b border-[#F4EFE3]/10 pb-3">
            <p className="font-semibold text-[#F4EFE3]">Quantum Knot — CG Lads (CC BY 4.0)</p>
            <p className="mt-1 text-xs">
              Deduplicated (4 identical meshes → 1 instanced buffer), simplified and re-materialised in the VEYRA palette.{" "}
              <a
                href="https://sketchfab.com/3d-models/quantum-knot-18ca4240a5b141aca4b160285251b365"
                target="_blank"
                rel="noreferrer"
                className="text-[#EBE0A0] underline"
              >
                Source
              </a>
            </p>
          </div>
          <div className="border-b border-[#F4EFE3]/10 pb-3">
            <p className="font-semibold text-[#F4EFE3]">Torus Knot — Riejoncer (CC BY 4.0)</p>
            <p className="mt-1 text-xs">
              Lightweight mobile and mid-tier fallback sculpture, re-materialised in the VEYRA palette.{" "}
              <a
                href="https://sketchfab.com/3d-models/torus-knot-free-download-0003fd14111e410d9bf834c7790606a7"
                target="_blank"
                rel="noreferrer"
                className="text-[#EBE0A0] underline"
              >
                Source
              </a>
            </p>
          </div>
          <div className="border-b border-[#F4EFE3]/10 pb-3">
            <p className="font-semibold text-[#F4EFE3]">Studio HDRIs — Poly Haven (CC0)</p>
            <p className="mt-1 text-xs">
              <em>Ferndale Studio 09</em> (Dimitrios Savva &amp; Jarod Guest) and <em>Studio Small 09</em> (Sergej Majboroda). Adaptive 1K HDR (desktop Ultra/High) and 512×256 HDR (mobile/Medium) derivatives.
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#F4EFE3]">PBR Metal Maps — ambientCG (CC0)</p>
            <p className="mt-1 text-xs">
              <em>Metal034</em> and <em>Metal048B</em> micro-roughness and lossless normal maps resized to 512×512 WebP.
            </p>
          </div>
        </div>
      </ModalDialog>

      {/* Discreet Founder Demo Presentation Controls */}
      <ModalDialog
        open={demoControlsOpen}
        onClose={() => setDemoControlsOpen(false)}
        title="Founder Demo Controls"
        subtitle="Simulate edge cases during the presentation without altering production code."
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4 border-b border-[#F4EFE3]/10 pb-4">
            <div>
              <p className="text-sm font-medium text-[#F4EFE3]">Simulated Offline Mode</p>
              <p className="text-xs text-[#D2CCBE]">
                Demonstrates offline banner and graceful draft preservation.
              </p>
            </div>
            <Button
              variant={simulatedOffline ? "teal" : "ghost"}
              size="sm"
              onClick={() => setSimulatedOffline(!simulatedOffline)}
            >
              {simulatedOffline ? (
                <>
                  <Wifi className="h-3.5 w-3.5" /> Go Online
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" /> Simulate Offline
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-4 border-b border-[#F4EFE3]/10 pb-4">
            <div>
              <p className="text-sm font-medium text-[#F4EFE3]">Verify States Preview</p>
              <p className="text-xs text-[#D2CCBE]">
                Jump directly to Valid, Revoked or Invalid QR verification pages.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button href="/verify/vyr_demo_p9xK4mN2qR7tW1zA8cE5hJ3u" variant="ghost" size="sm" onClick={() => setDemoControlsOpen(false)}>
                Valid
              </Button>
              <Button href="/verify/vyr_demo_revoked_X1zA4cE7hJ0mP3rS" variant="ghost" size="sm" onClick={() => setDemoControlsOpen(false)}>
                Revoked
              </Button>
              <Button href="/verify/not-a-valid-token" variant="ghost" size="sm" onClick={() => setDemoControlsOpen(false)}>
                Invalid
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F4EFE3]">Reset Synthetic Data</p>
              <p className="text-xs text-[#D2CCBE]">
                Restores the 6 seeded demo members, clears mock inbox and resets active card session.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                void resetAllDemoData();
                setDemoControlsOpen(false);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
            </Button>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#3B778C]/40 bg-[#1F4A5A]/22 p-3.5 text-xs text-[#D2CCBE]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#8EC5B6]" />
            <span>Zero real Supabase or Resend credentials are connected. All data stays strictly in your browser’s local storage.</span>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
