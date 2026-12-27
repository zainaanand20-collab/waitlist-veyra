"use client";

import React, { useState } from "react";
import { Download, Check } from "lucide-react";
import {
  exportCardPngBlob,
  type CardRenderData,
  type ExportFormat,
} from "@/lib/card/render-card";
import { Button, ModalDialog } from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

export function CardExportModal({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: CardRenderData;
}) {
  const { notify } = useDemo();
  const [busy, setBusy] = useState<string | null>(null);
  const [doneKey, setDoneKey] = useState<string | null>(null);

  const download = async (format: ExportFormat, side: "front" | "back" = "front") => {
    const key = `${format}-${side}`;
    setBusy(key);
    try {
      const res = await exportCardPngBlob(data, format, side);
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDoneKey(key);
      notify(`Downloaded ${res.filename} (${res.width}×${res.height} PNG)`);
      window.setTimeout(() => setDoneKey((k) => (k === key ? null : k)), 2200);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not export PNG.");
    } finally {
      setBusy(null);
    }
  };

  const OPTIONS: Array<{
    key: string;
    format: ExportFormat;
    side: "front" | "back";
    title: string;
    dims: string;
    desc: string;
  }> = [
    {
      key: "story-front",
      format: "story",
      side: "front",
      title: "Story Poster (with QR inset)",
      dims: "1080 × 1920 PNG",
      desc: "Sized for Instagram, WhatsApp & mobile stories.",
    },
    {
      key: "square-front",
      format: "square",
      side: "front",
      title: "Square Share — Front",
      dims: "1080 × 1080 PNG",
      desc: "Ideal for LinkedIn, X, and social profiles.",
    },
    {
      key: "square-back",
      format: "square",
      side: "back",
      title: "Square Share — QR Back",
      dims: "1080 × 1080 PNG",
      desc: "Includes scannable verification QR and tagline.",
    },
    {
      key: "card-front-front",
      format: "card-front",
      side: "front",
      title: "Card Face — Front Only",
      dims: "1012 × 638 PNG",
      desc: "Exact PDF card canvas specification.",
    },
    {
      key: "card-back-back",
      format: "card-back",
      side: "back",
      title: "Card Face — Back Only",
      dims: "1012 × 638 PNG",
      desc: "Exact PDF back face with QR code.",
    },
  ];

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Download Founding Card"
      subtitle="Rendered deterministically via 2D Canvas (no WebGL artefacts, crisp typography and scannable QR)."
    >
      <div className="divide-y divide-[#F4EFE3]/10">
        {OPTIONS.map((opt) => (
          <div
            key={opt.key}
            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-medium text-[#F4EFE3]">{opt.title}</p>
              <p className="mt-0.5 text-xs text-[#C8C2B4]">
                <span className="font-sans text-[#EBE0A0] tabular-nums">{opt.dims}</span> · {opt.desc}
              </p>
            </div>
            <Button
              size="sm"
              variant={opt.format === "story" ? "primary" : "ghost"}
              loading={busy === opt.key}
              onClick={() => void download(opt.format, opt.side)}
            >
              {doneKey === opt.key ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Saved
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" /> Export PNG
                </>
              )}
            </Button>
          </div>
        ))}
      </div>
    </ModalDialog>
  );
}
