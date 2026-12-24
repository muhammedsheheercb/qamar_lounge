"use client";

import { ReactLenis } from "lenis/react";
import { type ReactNode, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Lenis smooth scrolling on the root scroller (drives native window scroll).
 * Visitors who prefer reduced motion get plain native scrolling.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  return (
    <ReactLenis root options={{ lerp: 0.12, smoothWheel: !reduced }}>
      {children}
    </ReactLenis>
  );
}
