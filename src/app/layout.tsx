import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ViewTransitions } from "next-view-transitions";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import "./globals.css";

const barlow = localFont({
  src: [
    { path: "../fonts/Barlow-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Barlow-Bold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-barlow",
  display: "fallback",
});

const teko = localFont({
  src: "../fonts/Teko-Medium.woff2",
  weight: "400",
  variable: "--font-teko",
  display: "fallback",
});

const krisha = localFont({
  src: "../fonts/Krisha-Regular.woff2",
  weight: "400",
  variable: "--font-krisha",
  display: "fallback",
});

export const metadata: Metadata = {
  title: {
    default: "Qamar Lounge — Lebanese Food, Drinks & Shisha, Colindale",
    template: "%s — Qamar Lounge",
  },
  description:
    "Qamar Lounge, 2 Charcot Road, Colindale, London NW9 5WU. Lebanese mezze and grills, mocktails, coffee & tea, desserts and a shisha lounge.",
  icons: { icon: "/images/qamar/crest-64.png" },
};

export const viewport: Viewport = {
  themeColor: "#faf7f0",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ViewTransitions>
      <html
        lang="en"
        className={`${barlow.variable} ${teko.variable} ${krisha.variable}`}
      >
        <body className="bg-paper">
          <SmoothScroll>{children}</SmoothScroll>
        </body>
      </html>
    </ViewTransitions>
  );
}
