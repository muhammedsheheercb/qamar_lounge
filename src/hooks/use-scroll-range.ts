"use client";

import {
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import { type RefObject, useCallback, useEffect, useRef } from "react";

export interface RangeMetrics {
  /** Element top relative to the document. */
  top: number;
  /** Element height. */
  height: number;
  /** Viewport height. */
  vh: number;
  /** Viewport width. */
  vw: number;
}

export type RangeResolver = (m: RangeMetrics) => [start: number, end: number];

/**
 * Linear 0..1 progress of window scroll between two scroll positions resolved
 * from the target element geometry — equivalent to a ScrollTrigger start/end.
 */
export function useScrollRange(
  ref: RefObject<HTMLElement | null>,
  resolve: RangeResolver,
): MotionValue<number> {
  const { scrollY } = useScroll();
  const progress = useMotionValue(0);
  const range = useRef<[number, number]>([0, 1]);
  const resolveRef = useRef(resolve);
  resolveRef.current = resolve;

  const update = useCallback(
    (y: number) => {
      const [start, end] = range.current;
      const p = end === start ? 0 : (y - start) / (end - start);
      progress.set(Math.min(1, Math.max(0, p)));
    },
    [progress],
  );

  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      range.current = resolveRef.current({
        top: rect.top + window.scrollY,
        height: rect.height,
        vh: window.innerHeight,
        vw: window.innerWidth,
      });
      update(window.scrollY);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref, update]);

  useMotionValueEvent(scrollY, "change", update);

  return progress;
}

/** ScrollTrigger "top bottom" → "bottom top". */
export const enterToLeave: RangeResolver = ({ top, height, vh }) => [
  top - vh,
  top + height,
];
