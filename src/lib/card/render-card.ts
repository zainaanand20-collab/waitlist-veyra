import { CARD_SPEC, VEYRA_COLORS, VEYRA_COPY } from "@/design/tokens";
import { ROLE_LABELS, type CardVariant, type MemberRole } from "@/lib/domain/types";
import { renderQrToCanvas } from "./qr";

export interface CardRenderData {
  name: string;
  role: MemberRole;
  memberNo: string;
  joiningMonth: string;
  city?: string | null;
  variant: CardVariant;
  verifyUrl: string;
  isSample?: boolean;
  isDemo?: boolean;
}

export function formatJoiningMonth(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return "DEC 2026";
    return d
      .toLocaleDateString("en-GB", { month: "short", year: "numeric" })
      .toUpperCase();
  } catch {
    return "DEC 2026";
  }
}

export const SAMPLE_CARDS: Record<CardVariant, CardRenderData> = {
  professional: {
    name: "Dr. Arvind Kulkarni",
    role: "professional",
    memberNo: "VYR-000001",
    joiningMonth: "DEC 2026",
    city: "Pune",
    variant: "professional",
    verifyUrl: "https://veyra.example/verify/sample-preview-only",
    isSample: true,
    isDemo: true,
  },
  emerging: {
    name: "Kabir Malhotra",
    role: "founder",
    memberNo: "VYR-000003",
    joiningMonth: "DEC 2026",
    city: "Mumbai",
    variant: "emerging",
    verifyUrl: "https://veyra.example/verify/sample-preview-only",
    isSample: true,
    isDemo: true,
  },
};

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawVeyraMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  variant: CardVariant
) {
  const stroke1 = variant === "professional" ? VEYRA_COLORS.gold : VEYRA_COLORS.teal;
  const stroke2 =
    variant === "professional" ? VEYRA_COLORS.goldLight : VEYRA_COLORS.gold;
  const wordColor = variant === "professional" ? VEYRA_COLORS.ivory : VEYRA_COLORS.ink;

  const vw = height * 0.88;
  const thick = Math.max(4, height * 0.14);

  // Left straight stroke of V
  ctx.save();
  ctx.fillStyle = stroke1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + thick, y);
  ctx.lineTo(x + vw * 0.5 + thick * 0.18, y + height);
  ctx.lineTo(x + vw * 0.5 - thick * 0.35, y + height);
  ctx.closePath();
  ctx.fill();

  // Right straight stroke of V (slightly lighter / distinct gold tone)
  ctx.fillStyle = stroke2;
  ctx.beginPath();
  ctx.moveTo(x + vw - thick, y);
  ctx.lineTo(x + vw, y);
  ctx.lineTo(x + vw * 0.5 + thick * 0.32, y + height);
  ctx.lineTo(x + vw * 0.5 - thick * 0.18, y + height);
  ctx.closePath();
  ctx.fill();

  // Thin wide-spaced EYRA wordmark (Jost)
  const fontSize = Math.round(height * 0.68);
  ctx.font = `300 ${fontSize}px "Jost", "Manrope", "Inter", sans-serif`;
  ctx.fillStyle = wordColor;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  const letters = ["E", "Y", "R", "A"];
  let cx = x + vw + height * 0.36;
  const cy = y + height * 0.53;
  const spacing = height * 0.28;
  for (const ch of letters) {
    ctx.fillText(ch, cx, cy);
    cx += ctx.measureText(ch).width + spacing;
  }
  ctx.restore();
}

function drawSurfaceTexture(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: CardVariant
) {
  ctx.save();
  if (variant === "professional") {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#245566");
    grad.addColorStop(0.52, VEYRA_COLORS.teal);
    grad.addColorStop(1, VEYRA_COLORS.tealDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft radial highlight mimicking studio umbrella falloff
    const rad = ctx.createRadialGradient(w * 0.24, h * 0.16, 40, w * 0.35, h * 0.25, w * 0.72);
    rad.addColorStop(0, "rgba(235, 224, 160, 0.11)");
    rad.addColorStop(0.5, "rgba(59, 119, 140, 0.08)");
    rad.addColorStop(1, "rgba(9, 17, 22, 0.22)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Fine directional brushed metallic hairlines
    ctx.strokeStyle = "rgba(244, 239, 227, 0.028)";
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 7) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h * 0.42, h);
      ctx.stroke();
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#F8F4EA");
    grad.addColorStop(0.55, VEYRA_COLORS.ivory);
    grad.addColorStop(1, "#E7DFCE");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const rad = ctx.createRadialGradient(w * 0.78, h * 0.18, 30, w * 0.65, h * 0.28, w * 0.7);
    rad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
    rad.addColorStop(1, "rgba(31, 74, 90, 0.06)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Cotton cardstock subtle horizontal weave lines
    ctx.strokeStyle = "rgba(14, 26, 32, 0.018)";
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  // Watermark converging geometric V motif in far right background
  ctx.strokeStyle =
    variant === "professional"
      ? "rgba(201, 169, 107, 0.13)"
      : "rgba(31, 74, 90, 0.09)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.66, -30);
  ctx.lineTo(w * 0.86, h * 0.86);
  ctx.lineTo(w * 1.04, -30);
  ctx.stroke();

  ctx.strokeStyle =
    variant === "professional"
      ? "rgba(235, 224, 160, 0.08)"
      : "rgba(201, 169, 107, 0.18)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.70, -30);
  ctx.lineTo(w * 0.86, h * 0.76);
  ctx.lineTo(w * 1.00, -30);
  ctx.stroke();

  ctx.restore();
}

function drawInnerFrame(ctx: CanvasRenderingContext2D, w: number, h: number, variant: CardVariant) {
  const inset = 28;
  const lineCol =
    variant === "professional"
      ? "rgba(201, 169, 107, 0.56)"
      : "rgba(31, 74, 90, 0.34)";
  const tickCol =
    variant === "professional" ? VEYRA_COLORS.goldLight : VEYRA_COLORS.gold;

  ctx.save();
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 1.4;
  traceRoundedRect(ctx, inset, inset, w - inset * 2, h - inset * 2, 20);
  ctx.stroke();

  // Architectural corner accent dots
  const corners = [
    [inset + 14, inset + 14],
    [w - inset - 14, inset + 14],
    [inset + 14, h - inset - 14],
    [w - inset - 14, h - inset - 14],
  ];
  ctx.fillStyle = tickCol;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function wrapAndFitName(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): { fontSize: number; lines: string[] } {
  const clean = text.trim() || "Founding Member";
  for (let size = 62; size >= 32; size -= 2) {
    ctx.font = `500 ${size}px "Cormorant", "Cormorant Garamond", Georgia, serif`;
    if (ctx.measureText(clean).width <= maxWidth) {
      return { fontSize: size, lines: [clean] };
    }
    // Try balanced 2-line wrap
    const words = clean.split(/\s+/);
    if (words.length >= 2) {
      let line1 = "";
      let line2 = "";
      for (const word of words) {
        const candidate = line1 ? `${line1} ${word}` : word;
        if (ctx.measureText(candidate).width <= maxWidth && !line2) {
          line1 = candidate;
        } else {
          line2 = line2 ? `${line2} ${word}` : word;
        }
      }
      if (
        line1 &&
        line2 &&
        ctx.measureText(line1).width <= maxWidth &&
        ctx.measureText(line2).width <= maxWidth
      ) {
        if (size <= 50) return { fontSize: size, lines: [line1, line2] };
      }
    }
  }
  // Safe truncate fallback for extraordinarily long unbroken strings
  const size = 30;
  ctx.font = `500 ${size}px "Cormorant", "Cormorant Garamond", Georgia, serif`;
  let clipped = clean;
  while (clipped.length > 4 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return { fontSize: size, lines: [`${clipped}…`] };
}

/**
 * Draws the logical 1012 × 638 card FRONT onto the given canvas.
 * Shared verbatim between Three.js card texture and PNG exporter.
 */
export function drawCardFront(
  ctx: CanvasRenderingContext2D,
  data: CardRenderData,
  options?: { rounded?: boolean; scale?: number }
) {
  const scale = options?.scale ?? 1;
  const w = CARD_SPEC.width;
  const h = CARD_SPEC.height;
  const isPro = data.variant === "professional";

  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, w, h);

  if (options?.rounded) {
    traceRoundedRect(ctx, 0, 0, w, h, CARD_SPEC.cornerRadius);
    ctx.clip();
  }

  drawSurfaceTexture(ctx, w, h, data.variant);
  drawInnerFrame(ctx, w, h, data.variant);

  // Top-left VEYRA wordmark
  drawVeyraMark(ctx, 64, 62, 46, data.variant);

  // Top-right label (WCAG AA+ contrast colors: Gold Light on Teal, Teal Deep on Ivory)
  const labelColor = isPro ? VEYRA_COLORS.goldLight : VEYRA_COLORS.tealDeep;
  const nameColor = isPro ? VEYRA_COLORS.ivory : VEYRA_COLORS.ink;
  const metaColor = isPro ? VEYRA_COLORS.ivoryMuted : "#2E4D59";

  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.font = '600 15px "Manrope", "Inter", sans-serif';
  ctx.fillStyle = labelColor;
  ctx.fillText("FOUNDING MEMBER", w - 64, 70);

  if (data.isSample || data.isDemo) {
    ctx.font = '600 12px "Inter", sans-serif';
    ctx.fillStyle = isPro
      ? "rgba(235, 224, 160, 0.78)"
      : "rgba(31, 74, 90, 0.72)";
    const tag = data.isSample ? "SAMPLE CARD · PREVIEW" : "DEMO SYNTHETIC RECORD";
    ctx.fillText(tag, w - 64, 98);
  }

  // Thin horizontal hairline below header
  ctx.strokeStyle = isPro
    ? "rgba(201, 169, 107, 0.30)"
    : "rgba(31, 74, 90, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, 148);
  ctx.lineTo(w - 64, 148);
  ctx.stroke();

  // Member name (auto-fitted Cormorant, zero clipping)
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const fitted = wrapAndFitName(ctx, data.name, w - 160);
  ctx.font = `500 ${fitted.fontSize}px "Cormorant", "Cormorant Garamond", Georgia, serif`;
  ctx.fillStyle = nameColor;

  const baseNameY = fitted.lines.length === 1 ? 336 : 304;
  fitted.lines.forEach((line, idx) => {
    ctx.fillText(line, 64, baseNameY + idx * (fitted.fontSize * 1.08));
  });

  // Role subtitle
  const roleY = baseNameY + (fitted.lines.length - 1) * (fitted.fontSize * 1.08) + 46;
  ctx.font = '600 17px "Manrope", "Inter", sans-serif';
  ctx.fillStyle = labelColor;
  ctx.fillText(ROLE_LABELS[data.role].toUpperCase(), 64, roleY);

  // Bottom metadata row: Member No, Joined, City (only when approved/visible)
  const footerLineY = h - 134;
  ctx.strokeStyle = isPro
    ? "rgba(201, 169, 107, 0.28)"
    : "rgba(31, 74, 90, 0.15)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, footerLineY);
  ctx.lineTo(w - 64, footerLineY);
  ctx.stroke();

  const cols: Array<{ label: string; value: string; x: number; align: CanvasTextAlign }> = [
    { label: "MEMBER NO.", value: data.memberNo, x: 64, align: "left" },
    { label: "JOINED", value: data.joiningMonth, x: data.city ? 430 : w - 64, align: data.city ? "left" : "right" },
  ];
  if (data.city) {
    cols.push({
      label: "CITY",
      value: data.city.length > 22 ? `${data.city.slice(0, 21)}…` : data.city,
      x: w - 64,
      align: "right",
    });
  }

  for (const col of cols) {
    ctx.textAlign = col.align;
    ctx.font = '600 12px "Manrope", "Inter", sans-serif';
    ctx.fillStyle = labelColor;
    ctx.fillText(col.label, col.x, h - 98);

    ctx.font = '500 22px "Inter", "Manrope", sans-serif';
    ctx.fillStyle = col.label === "MEMBER NO." ? nameColor : metaColor;
    ctx.fillText(col.value, col.x, h - 66);
  }

  ctx.restore();
}

/**
 * Draws the logical 1012 × 638 card BACK onto the given canvas (with scannable QR).
 */
export async function drawCardBack(
  ctx: CanvasRenderingContext2D,
  data: CardRenderData,
  options?: { rounded?: boolean; scale?: number }
) {
  const scale = options?.scale ?? 1;
  const w = CARD_SPEC.width;
  const h = CARD_SPEC.height;
  const isPro = data.variant === "professional";

  const qrCanvas = await renderQrToCanvas(
    data.verifyUrl,
    252,
    VEYRA_COLORS.ink,
    VEYRA_COLORS.ivoryPaper
  );

  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, w, h);

  if (options?.rounded) {
    traceRoundedRect(ctx, 0, 0, w, h, CARD_SPEC.cornerRadius);
    ctx.clip();
  }

  drawSurfaceTexture(ctx, w, h, data.variant);
  drawInnerFrame(ctx, w, h, data.variant);

  const labelColor = isPro ? VEYRA_COLORS.goldLight : VEYRA_COLORS.tealDeep;
  const textColor = isPro ? VEYRA_COLORS.ivory : VEYRA_COLORS.ink;
  const mutedColor = isPro ? VEYRA_COLORS.ivoryMuted : "#2E4D59";

  // Left: Tagline & verification copy
  drawVeyraMark(ctx, 64, 72, 34, data.variant);

  ctx.textAlign = "left";
  ctx.font = 'italic 500 44px "Cormorant", "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = textColor;
  ctx.fillText(VEYRA_COPY.tagline, 64, 276);

  ctx.font = '600 13px "Manrope", "Inter", sans-serif';
  ctx.fillStyle = labelColor;
  ctx.fillText("SCAN TO VERIFY WAITLIST STATUS", 64, 346);

  const shortUrl = data.verifyUrl.replace(/^https?:\/\//, "");
  const displayUrl = shortUrl.length > 44 ? `${shortUrl.slice(0, 42)}…` : shortUrl;
  ctx.font = '400 15px "Inter", sans-serif';
  ctx.fillStyle = mutedColor;
  ctx.fillText(displayUrl, 64, 378);

  ctx.font = '400 14px "Inter", sans-serif';
  ctx.fillStyle = isPro
    ? "rgba(200, 194, 180, 0.85)"
    : "rgba(20, 51, 63, 0.82)";
  ctx.fillText(
    "This card confirms waitlist membership,",
    64,
    h - 102
  );
  ctx.fillText(
    "not verified professional credentials.",
    64,
    h - 80
  );

  // Right: High-contrast QR plate with generous quiet zone
  const plateSize = 296;
  const px = w - 64 - plateSize;
  const py = Math.round((h - plateSize) / 2) - 8;

  ctx.fillStyle = VEYRA_COLORS.ivoryPaper;
  traceRoundedRect(ctx, px, py, plateSize, plateSize, 16);
  ctx.fill();

  ctx.strokeStyle = isPro ? VEYRA_COLORS.gold : "rgba(31, 74, 90, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.drawImage(qrCanvas, px + 22, py + 22, plateSize - 44, plateSize - 44);

  // Member no micro-caption under QR plate
  ctx.textAlign = "center";
  ctx.font = '500 15px "Inter", sans-serif';
  ctx.fillStyle = labelColor;
  ctx.fillText(data.memberNo, px + plateSize / 2, py + plateSize + 36);

  ctx.restore();
}

export type ExportFormat = "square" | "story" | "card-front" | "card-back";

async function ensureFontsReady() {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
}

/**
 * Deterministic off-WebGL PNG exporter matching exact PDF dimensions:
 * - square: 1080 × 1080 PNG
 * - story: 1080 × 1920 PNG
 * - card-front / card-back: 1012 × 638 PNG
 */
export async function exportCardPngBlob(
  data: CardRenderData,
  format: ExportFormat,
  side: "front" | "back" = "front"
): Promise<{ blob: Blob; filename: string; width: number; height: number }> {
  await ensureFontsReady();

  if (format === "card-front" || format === "card-back") {
    const c = document.createElement("canvas");
    c.width = CARD_SPEC.width;
    c.height = CARD_SPEC.height;
    const ctx = c.getContext("2d")!;
    if (format === "card-front") {
      drawCardFront(ctx, data, { rounded: true });
    } else {
      await drawCardBack(ctx, data, { rounded: true });
    }
    const blob = await new Promise<Blob>((resolve, reject) =>
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))), "image/png")
    );
    return {
      blob,
      filename: `VEYRA-${data.memberNo}-${format}.png`,
      width: c.width,
      height: c.height,
    };
  }

  const dims = format === "square" ? CARD_SPEC.exportSquare : CARD_SPEC.exportStory;
  const out = document.createElement("canvas");
  out.width = dims.width;
  out.height = dims.height;
  const ctx = out.getContext("2d")!;

  // Rich Ink architectural backdrop
  const bg = ctx.createLinearGradient(0, 0, dims.width, dims.height);
  bg.addColorStop(0, "#12232B");
  bg.addColorStop(0.5, VEYRA_COLORS.ink);
  bg.addColorStop(1, VEYRA_COLORS.inkAbyss);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, dims.width, dims.height);

  // Subtle ambient teal halo & converging gold V lines
  const halo = ctx.createRadialGradient(
    dims.width * 0.5,
    dims.height * 0.48,
    40,
    dims.width * 0.5,
    dims.height * 0.48,
    dims.width * 0.65
  );
  halo.addColorStop(0, "rgba(31, 74, 90, 0.36)");
  halo.addColorStop(1, "rgba(14, 26, 32, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, dims.width, dims.height);

  ctx.save();
  ctx.strokeStyle = "rgba(201, 169, 107, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dims.width * 0.08, 0);
  ctx.lineTo(dims.width * 0.5, dims.height * 0.92);
  ctx.lineTo(dims.width * 0.92, 0);
  ctx.stroke();
  ctx.restore();

  // Render crisp card offscreen at 1012×638 then composite with contact shadow
  const cardCanvas = document.createElement("canvas");
  cardCanvas.width = CARD_SPEC.width;
  cardCanvas.height = CARD_SPEC.height;
  const cCtx = cardCanvas.getContext("2d")!;
  if (side === "back") {
    await drawCardBack(cCtx, data, { rounded: true });
  } else {
    drawCardFront(cCtx, data, { rounded: true });
  }

  if (format === "square") {
    // Wordmark top
    ctx.textAlign = "center";
    ctx.font = '600 18px "Manrope", sans-serif';
    ctx.fillStyle = VEYRA_COLORS.goldLight;
    ctx.fillText("VEYRA · FOUNDING WAITLIST", dims.width / 2, 118);

    const cardW = 924;
    const cardH = Math.round(cardW / CARD_SPEC.aspectRatio);
    const cx = Math.round((dims.width - cardW) / 2);
    const cy = Math.round((dims.height - cardH) / 2) - 10;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.58)";
    ctx.shadowBlur = 64;
    ctx.shadowOffsetY = 30;
    ctx.drawImage(cardCanvas, cx, cy, cardW, cardH);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.font = 'italic 500 36px "Cormorant", Georgia, serif';
    ctx.fillStyle = VEYRA_COLORS.ivory;
    ctx.fillText(
      side === "back" ? "Founding Member Verification" : VEYRA_COPY.tagline,
      dims.width / 2,
      cy + cardH + 92
    );

    ctx.font = '500 16px "Inter", sans-serif';
    ctx.fillStyle = VEYRA_COLORS.ivoryMuted;
    ctx.fillText(
      `${data.memberNo} · Waitlist membership (not verified credentials)`,
      dims.width / 2,
      cy + cardH + 140
    );
  } else {
    // Story 1080 × 1920
    drawVeyraMark(ctx, dims.width / 2 - 148, 220, 56, "professional");

    ctx.textAlign = "center";
    ctx.font = '600 20px "Manrope", sans-serif';
    ctx.fillStyle = VEYRA_COLORS.goldLight;
    ctx.fillText("FOUNDING MEMBER", dims.width / 2, 344);

    const cardW = 956;
    const cardH = Math.round(cardW / CARD_SPEC.aspectRatio);
    const cx = Math.round((dims.width - cardW) / 2);
    const cy = 540;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.62)";
    ctx.shadowBlur = 72;
    ctx.shadowOffsetY = 34;
    ctx.drawImage(cardCanvas, cx, cy, cardW, cardH);
    ctx.restore();

    // Secondary mini QR plate below card on story poster
    const qrCanvas = await renderQrToCanvas(
      data.verifyUrl,
      196,
      VEYRA_COLORS.ink,
      VEYRA_COLORS.ivoryPaper
    );
    const qSize = 224;
    const qx = Math.round((dims.width - qSize) / 2);
    const qy = 1280;
    ctx.fillStyle = VEYRA_COLORS.ivoryPaper;
    traceRoundedRect(ctx, qx, qy, qSize, qSize, 16);
    ctx.fill();
    ctx.strokeStyle = VEYRA_COLORS.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(qrCanvas, qx + 14, qy + 14, qSize - 28, qSize - 28);

    ctx.textAlign = "center";
    ctx.font = 'italic 500 50px "Cormorant", Georgia, serif';
    ctx.fillStyle = VEYRA_COLORS.ivory;
    ctx.fillText(VEYRA_COPY.tagline, dims.width / 2, 1612);

    ctx.font = '500 20px "Inter", sans-serif';
    ctx.fillStyle = VEYRA_COLORS.goldLight;
    ctx.fillText("Scan to verify waitlist status", dims.width / 2, 1672);

    ctx.font = '400 18px "Inter", sans-serif';
    ctx.fillStyle = VEYRA_COLORS.ivoryMuted;
    ctx.fillText(
      "Waitlist membership · Not verified credentials",
      dims.width / 2,
      1768
    );
  }

  const blob = await new Promise<Blob>((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG export failed"))), "image/png")
  );
  return {
    blob,
    filename: `VEYRA-${data.memberNo}-${format}-${side}.png`,
    width: dims.width,
    height: dims.height,
  };
}
