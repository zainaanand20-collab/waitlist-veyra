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
    "Founding waitlist and interactive membership card prototype connecting retired professionals with students, founders, and small businesses.",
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
      <body className="bg-[#0E1A20] text-[#F4EFE3] antialiased">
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
