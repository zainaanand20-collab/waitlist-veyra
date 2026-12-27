import type { Metadata, Viewport } from "next";
import { Cormorant, Inter, Jost, Manrope } from "next/font/google";
import "./globals.css";
import { DemoProvider } from "@/components/layout/DemoProvider";
import { CanvasLoader } from "@/components/layout/CanvasLoader";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VEYRA — Where Experience Continues.",
  description:
    "Founding waitlist and interactive membership card prototype connecting retired professionals with students, founders and small businesses.",
};

export const viewport: Viewport = {
  themeColor: "#0E1A20",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${inter.variable} ${jost.variable}`}
    >
      <body className="bg-[#071015] text-[#F4EFE3] antialiased">
        {/* Global single pre-baked Snell's-law Liquid Glass SVG filter (0ms JS CPU, 4 KB sprite!) */}
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          className="pointer-events-none fixed h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter
              id="veyra-glass-refract"
              x="-6%"
              y="-10%"
              width="112%"
              height="120%"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href="/assets/glass/squircle_normal_128.png"
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="normalMap"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="normalMap"
                scale="10"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        <DemoProvider>
          <CanvasLoader />
          <div className="relative z-10 flex min-h-[100svh] flex-col">
            <SiteHeader />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </DemoProvider>
      </body>
    </html>
  );
}
