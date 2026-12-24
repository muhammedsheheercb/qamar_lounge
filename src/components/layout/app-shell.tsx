"use client";

import { useLenis } from "lenis/react";
import { type ReactNode, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type ShellVariant = "home" | "hero" | "plain";

/**
 * Wrapper standing in for the reference <body>/#app state classes.
 * - home: full intro (hero-loader.js): started → enable-scroll @2.5s → finished @3.5s
 * - hero: inner page hero entrance (body:not(.home) rules)
 */
export function AppShell({
  variant,
  children,
}: {
  variant: ShellVariant;
  children: ReactNode;
}) {
  const [started, setStarted] = useState(false);
  const [scroll, setScroll] = useState(variant !== "home");
  const [finished, setFinished] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    if (variant === "plain") return;
    window.scrollTo(0, 0);
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => setStarted(true)),
    );
    const t1 = window.setTimeout(() => setScroll(true), 2500);
    const t2 = window.setTimeout(() => setFinished(true), 3500);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [variant]);

  useEffect(() => {
    if (!lenis) return;
    if (scroll) lenis.start();
    else lenis.stop();
  }, [lenis, scroll]);

  return (
    <div
      id="app"
      className={cn(
        variant === "home" ? "home hero-animation-enabled" : "page-inner",
        started && "hero-animation-started",
        scroll && "enable-scroll",
        finished && "hero-animation-finished",
      )}
    >
      {children}
    </div>
  );
}
