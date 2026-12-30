"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Share2,
  RotateCw,
  ShieldCheck,
  Trash2,
  Save,
  Mail,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { VEYRA_COPY } from "@/design/tokens";
import {
  formatJoiningMonth,
  type CardRenderData,
} from "@/lib/card/render-card";
import { cardFrontCity } from "@/lib/domain/privacy";
import type { MemberBundle } from "@/lib/domain/types";
import { ROLE_LABELS } from "@/lib/domain/types";
import { demoRepo } from "@/lib/repo/demo-repo";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import {
  deleteMemberDataAction,
  getActiveMemberBundleAction,
  setMarketingConsentAction,
  updateProfileAction,
} from "@/app/actions/waitlist";
import { sceneStore } from "@/scene/scene-store";
import {
  Button,
  Eyebrow,
  LoadingState,
  ModalDialog,
  StatusBadge,
} from "@/components/ui/primitives";
import { CardExportModal } from "@/components/card/CardExportModal";
import { useDemo } from "@/components/layout/DemoProvider";

export function MyCardClient() {
  const params = useSearchParams();
  const { notify, refreshEmails, setInboxOpen, storeTick } = useDemo();

  const [bundle, setBundle] = useState<MemberBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletedState, setDeletedState] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Magic-link retrieval state when unauthenticated
  const [lookupEmail, setLookupEmail] = useState(params.get("email") ?? "");
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);
  const [lookupLink, setLookupLink] = useState<string | null>(null);

  // Profile edit state
  const [editName, setEditName] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editCityVisible, setEditCityVisible] = useState(false);
  const [editNote, setEditNote] = useState("");
  const [saving, setSaving] = useState(false);

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const loadBundle = useCallback(async () => {
    const token = params.get("token");
    let found: MemberBundle | null = null;
    if (IS_DEMO_MODE) {
      if (token) {
        found = await demoRepo.getMemberBundleByToken(token);
        if (found) await demoRepo.setActiveSessionMemberId(found.member.id);
      } else {
        const sid = await demoRepo.getActiveSessionMemberId();
        if (sid) found = await demoRepo.getMemberBundle(sid);
      }
    } else {
      found = await getActiveMemberBundleAction();
    }
    setBundle(found);
    if (found) {
      setEditName(found.member.name);
      setEditCity(found.member.city);
      setEditCityVisible(found.member.cityVisibleOnCard);
      setEditNote(found.member.skillsNote);
      const origin =
        typeof window !== "undefined" ? window.location.origin : "https://veyra.example";
      sceneStore.chapter = "myCard";
      sceneStore.cardVariant = found.card.variant;
      sceneStore.cardData = {
        name: found.member.name,
        role: found.member.role,
        memberNo: found.member.memberNo ?? "VYR-000000",
        joiningMonth: formatJoiningMonth(found.member.verifiedAt ?? found.member.createdAt),
        city: cardFrontCity(found.member),
        variant: found.card.variant,
        verifyUrl: `${origin}/verify/${found.card.qrToken}`,
        isSample: false,
        isDemo: found.member.isDemoSynthetic,
      };
    } else {
      sceneStore.chapter = "join";
    }
    setLoading(false);
  }, [params]);

  useEffect(() => {
    void loadBundle();
  }, [loadBundle, storeTick]);

  const handleRequestLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupEmail.trim()) return;
    const res = await demoRepo.requestSignInLink(lookupEmail.trim());
    await refreshEmails();
    setLookupMsg(res.message);
    setLookupLink(res.previewLink ?? null);
    notify("Open the Demo Inbox to view your simulated access link.");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bundle) return;
    setSaving(true);
    try {
      const patch = {
        name: editName,
        city: editCity,
        cityVisibleOnCard: editCityVisible,
        skillsNote: editNote,
      };
      if (IS_DEMO_MODE) {
        await demoRepo.updateMemberProfile(bundle.member.id, patch);
      } else {
        await updateProfileAction(patch);
      }
      await loadBundle();
      notify("Profile details updated on your founding card.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMarketing = async (granted: boolean) => {
    if (!bundle) return;
    if (IS_DEMO_MODE) {
      await demoRepo.setMarketingConsent(bundle.member.id, granted);
    } else {
      await setMarketingConsentAction(granted);
    }
    await loadBundle();
    notify(granted ? "Subscribed to optional updates." : "Unsubscribed from marketing updates.");
  };

  const handleDelete = async () => {
    if (!bundle) return;
    setDeleting(true);
    try {
      if (IS_DEMO_MODE) {
        await demoRepo.deleteMemberData(bundle.member.id);
        await refreshEmails();
      } else {
        await deleteMemberDataAction();
      }
      setDeleteOpen(false);
      setBundle(null);
      setDeletedState(true);
      notify(
        IS_DEMO_MODE
          ? "Your demo details were deleted and a confirmation email placed in Demo Inbox."
          : "Your waitlist details have been permanently deleted."
      );
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32">
        <LoadingState label="Loading your founding card…" />
      </div>
    );
  }

  if (deletedState) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-32 pb-20">
        <div className="veyra-glass-shell veyra-lg-vessel rounded-[30px] p-8 text-center">
          <span className="veyra-lg-prism-rim" aria-hidden="true" />
          <span className="veyra-lg-top-lip" aria-hidden="true" />
          <div className="relative z-10">
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#8EC5B6]" />
          <h1
            className="mt-4 text-3xl text-[#F4EFE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Your details are deleted.
          </h1>
          <p className="mt-2 text-sm text-[#C8C2B4]">
            {IS_DEMO_MODE
              ? "We removed your details from the VEYRA waitlist and invalidated your QR verification token. A confirmation preview has been added to the Demo Inbox."
              : "We removed your details from the VEYRA waitlist and invalidated your QR verification link."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {IS_DEMO_MODE && (
              <Button variant="ghost" onClick={() => setInboxOpen(true)}>
                <Mail className="h-4 w-4" /> View deletion email
              </Button>
            )}
            <Button href="/">Return home</Button>
          </div>
          </div>
        </div>
      </div>
    );
  }

  if (!bundle) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-32 pb-20">
        <Eyebrow>Private Access</Eyebrow>
        <h1
          className="mt-3 text-4xl font-normal text-[#F4EFE3]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Retrieve your founding card.
        </h1>
        <p className="mt-2 text-sm text-[#C8C2B4]">
          {IS_DEMO_MODE ? (
            <>
              Enter the email you registered with (or try a synthetic seed account like{" "}
              <span className="text-[#EBE0A0]">arvind.kulkarni@demo.veyra.example</span>) to simulate a private sign-in link.
            </>
          ) : (
            "Enter the verified email address associated with your founding member card."
          )}
        </p>

        <form
          onSubmit={handleRequestLink}
          className="veyra-glass-shell veyra-lg-vessel mt-6 space-y-4 rounded-[30px] p-6 sm:p-7"
        >
          <div className="relative z-10 space-y-4">
          <div>
            <label htmlFor="lookup-email" className="block text-sm font-medium text-[#F4EFE3]">
              Email address
            </label>
            <input
              id="lookup-email"
              type="email"
              required
              value={lookupEmail}
              onChange={(e) => setLookupEmail(e.target.value)}
              placeholder={IS_DEMO_MODE ? "name@demo.veyra.example" : "you@example.com"}
              className="mt-2 min-h-[48px] w-full rounded-[16px] border border-[#F4EFE3]/20 bg-[#0B171D]/78 px-4 text-[16px] text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
            />
          </div>
          <Button type="submit" size="md" className="w-full">
            {IS_DEMO_MODE ? "Send private demo link" : "Send private sign-in link"}
          </Button>
          {IS_DEMO_MODE && lookupMsg && (
            <div className="rounded-2xl border border-[#C9A96B]/35 bg-[#C9A96B]/10 p-3 text-xs text-[#F4EFE3]">
              <p>{lookupMsg}</p>
              <div className="mt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setInboxOpen(true)}
                  className="font-semibold text-[#EBE0A0] underline cursor-pointer"
                >
                  Open Demo Inbox
                </button>
                {lookupLink && (
                  <Link href={lookupLink} className="font-semibold text-[#8EC5B6] underline">
                    Open link directly →
                  </Link>
                )}
              </div>
            </div>
          )}
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-[#C8C2B4]">
          New here?{" "}
          <Link href="/join" className="text-[#EBE0A0] underline">
            Claim your founding card
          </Link>
        </p>
      </div>
    );
  }

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://veyra.example";
  const cardData: CardRenderData = {
    name: bundle.member.name,
    role: bundle.member.role,
    memberNo: bundle.member.memberNo ?? "VYR-000000",
    joiningMonth: formatJoiningMonth(bundle.member.verifiedAt ?? bundle.member.createdAt),
    city: cardFrontCity(bundle.member),
    variant: bundle.card.variant,
    verifyUrl: `${origin}/verify/${bundle.card.qrToken}`,
    isSample: false,
    isDemo: bundle.member.isDemoSynthetic,
  };

  const mktConsent = bundle.consents.find((c) => c.purpose === "marketing_updates");
  const mktActive = Boolean(mktConsent) && !mktConsent?.withdrawnAt;
  const isRevoked = Boolean(bundle.card.revokedAt) || bundle.member.status === "revoked";

  return (
    <div className="mx-auto max-w-[1280px] px-5 pt-28 pb-20 sm:px-8 lg:px-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Eyebrow>My Founding Card · {cardData.memberNo}</Eyebrow>
          <h1
            className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-normal text-[#F4EFE3]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {bundle.member.name}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone={isRevoked ? "revoked" : "active"}>
            {isRevoked ? "Revoked" : "Active Waitlist Card"}
          </StatusBadge>
          <StatusBadge tone="demo">Demo Record</StatusBadge>
        </div>
      </div>

      {/* Interactive 3D inspection stage */}
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div
            role="application"
            aria-label="Your founding card — drag to rotate"
            onPointerDown={(e) => {
              dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!dragRef.current.active) return;
              const dx = e.clientX - dragRef.current.lastX;
              const dy = e.clientY - dragRef.current.lastY;
              dragRef.current.lastX = e.clientX;
              dragRef.current.lastY = e.clientY;
              sceneStore.cardDragYaw += dx * 0.008;
              sceneStore.cardDragPitch = Math.max(
                -0.65,
                Math.min(0.65, sceneStore.cardDragPitch + dy * 0.006)
              );
            }}
            onPointerUp={() => {
              dragRef.current.active = false;
            }}
            className="h-[300px] sm:h-[360px] w-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
          />
          <span className="mt-10 rounded-full border border-[#F4EFE3]/15 bg-[#0E1A20]/80 px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] text-[#D2CCBE] backdrop-blur-md">
            Drag to rotate · {ROLE_LABELS[bundle.member.role]} Edition
          </span>

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Button size="sm" onClick={() => setExportOpen(true)}>
              <Download className="h-3.5 w-3.5" /> Download PNG
            </Button>
            <Button
              variant="teal"
              size="sm"
              onClick={async () => {
                try {
                  if (navigator.share) {
                    await navigator.share({
                      title: `VEYRA ${cardData.memberNo}`,
                      text: VEYRA_COPY.tagline,
                      url: cardData.verifyUrl,
                    });
                    return;
                  }
                  await navigator.clipboard.writeText(cardData.verifyUrl);
                  notify("Verification link copied.");
                } catch {
                  notify(`Link: ${cardData.verifyUrl}`);
                }
              }}
            >
              <Share2 className="h-3.5 w-3.5" /> Share
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const next = !flipped;
                setFlipped(next);
                sceneStore.cardFlipped = next;
              }}
            >
              <RotateCw className="h-3.5 w-3.5" /> {flipped ? "Show front" : "Flip to QR"}
            </Button>
            <Button href={`/verify/${bundle.card.qrToken}`} variant="ghost" size="sm">
              <ShieldCheck className="h-3.5 w-3.5" /> Verify page
            </Button>
          </div>
        </div>

        {/* Account details, corrections & privacy actions */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="veyra-glass-shell veyra-lg-vessel rounded-[30px] p-6 space-y-4 font-sans"
          >
            <h2
              className="text-2xl font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Correct my details
            </h2>
            <div>
              <label htmlFor="mc-name" className="block text-xs uppercase tracking-[0.14em] text-[#D2CCBE]">
                Full name
              </label>
              <input
                id="mc-name"
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-[14px] border border-[#F4EFE3]/20 bg-[#0B171D]/78 px-3.5 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="mc-city" className="block text-xs uppercase tracking-[0.14em] text-[#D2CCBE]">
                City
              </label>
              <input
                id="mc-city"
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-[14px] border border-[#F4EFE3]/20 bg-[#0B171D]/78 px-3.5 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              />
            </div>
            {bundle.member.ageGroup === "18_plus" && (
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#D2CCBE]">
                <input
                  type="checkbox"
                  checked={editCityVisible}
                  onChange={(e) => setEditCityVisible(e.target.checked)}
                  className="h-4 w-4 accent-[#C9A96B]"
                />
                Show city on card front
              </label>
            )}
            <div>
              <label htmlFor="mc-note" className="block text-xs uppercase tracking-[0.14em] text-[#D2CCBE]">
                Skills / help line
              </label>
              <input
                id="mc-note"
                type="text"
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                className="mt-1.5 min-h-[44px] w-full rounded-[14px] border border-[#F4EFE3]/20 bg-[#0B171D]/78 px-3.5 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              />
            </div>
            <Button type="submit" size="sm" loading={saving}>
              <Save className="h-3.5 w-3.5" /> Save corrections
            </Button>
          </form>

          <div className="veyra-glass-shell veyra-lg-vessel rounded-[30px] p-6 space-y-4">
            <h2
              className="text-2xl font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Privacy &amp; data controls
            </h2>

            {bundle.member.ageGroup === "18_plus" ? (
              <div className="flex items-center justify-between gap-4 border-b border-[#F4EFE3]/10 pb-4">
                <div>
                  <p className="text-sm font-medium text-[#F4EFE3]">Marketing updates</p>
                  <p className="text-xs text-[#D2CCBE]">
                    {mktActive ? "Currently subscribed." : "Unsubscribed."}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void handleToggleMarketing(!mktActive)}
                >
                  {mktActive ? "Unsubscribe" : "Opt in"}
                </Button>
              </div>
            ) : (
              <p className="border-b border-[#F4EFE3]/10 pb-4 text-xs text-[#D2CCBE]">
                Under-18 protection active: marketing emails disabled, phone/LinkedIn omitted and public QR verification displays first name only.
              </p>
            )}

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#F4EFE3]">Delete my data</p>
                <p className="text-xs text-[#D2CCBE]">
                  Removes your profile and invalidates this card’s QR code immediately.
                </p>
              </div>
              <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        </div>
      </div>

      <CardExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        data={cardData}
      />

      <ModalDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete your waitlist data?"
        subtitle={
          IS_DEMO_MODE
            ? "This immediately removes your profile from the synthetic demo database and marks your QR verification link invalid."
            : "This immediately removes your profile from the VEYRA waitlist and marks your QR verification link invalid."
        }
      >
        <div className="flex items-start gap-3 rounded-[2px] border border-[#E08E79]/40 bg-[#8F2F20]/18 p-4 text-sm text-[#F4EFE3]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E08E79]" />
          <p>This action cannot be undone for this member record.</p>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={() => void handleDelete()}>
            Confirm deletion
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
