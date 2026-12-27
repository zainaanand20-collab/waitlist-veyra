import QRCode from "qrcode";

/**
 * Generates an ISO-compliant QR code directly into a Canvas or DataURL offline.
 */
export async function renderQrToCanvas(
  url: string,
  size = 240,
  darkColor = "#0E1A20",
  lightColor = "#F4EFE3"
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
  return canvas;
}

export async function generateQrDataUrl(
  url: string,
  size = 240,
  darkColor = "#0E1A20",
  lightColor = "#F4EFE3"
): Promise<string> {
  return QRCode.toDataURL(url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

/** Pure matrix generator usable in Node unit tests & SVG renderers */
export function buildQrMatrix(url: string) {
  return QRCode.create(url, { errorCorrectionLevel: "M" });
}
