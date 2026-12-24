"use client";

import {
  animate,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
} from "framer-motion";
import { POWER3_OUT_BEZIER } from "@/lib/ease";

/**
 * Reproduces GSAP ScrollTrigger `scrub: <seconds>`: the returned value chases
 * the source progress, catching up over `seconds` with a power3.out ease.
 */
export function useScrub(
  source: MotionValue<number>,
  seconds: number,
): MotionValue<number> {
  const value = useMotionValue(source.get());

  useMotionValueEvent(source, "change", (latest) => {
    if (seconds <= 0) {
      value.set(latest);
      return;
    }
    animate(value, latest, {
      duration: seconds,
      ease: [...POWER3_OUT_BEZIER],
    });
  });

  return value;
}
