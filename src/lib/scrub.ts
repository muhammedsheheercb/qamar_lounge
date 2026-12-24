import { animate } from "framer-motion";
import { POWER3_OUT_BEZIER } from "./ease";

/**
 * Imperative ScrollTrigger-style scrub: `set(target)` makes the value chase
 * `target` over `seconds` with power3.out; `seconds <= 0` applies instantly.
 */
export function createScrub(
  seconds: number,
  onUpdate: (v: number) => void,
  initial = 0,
) {
  let value = initial;
  let stop: (() => void) | undefined;
  onUpdate(value);
  return {
    set(target: number) {
      stop?.();
      if (seconds <= 0) {
        value = target;
        onUpdate(value);
        return;
      }
      stop = animate(value, target, {
        duration: seconds,
        ease: [...POWER3_OUT_BEZIER],
        onUpdate: (v) => {
          value = v;
          onUpdate(v);
        },
      }).stop;
    },
    stop() {
      stop?.();
    },
  };
}

/** Progress of window scroll for ScrollTrigger "top bottom" → "bottom top". */
export function enterLeaveProgress(el: Element) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const p = (vh - r.top) / (vh + r.height);
  return Math.min(1, Math.max(0, p));
}
