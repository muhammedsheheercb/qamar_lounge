/** Easing functions matching the GSAP eases used by the reference site. */
export type EaseFn = (t: number) => number;

const TWO_PI = Math.PI * 2;

export const power1In: EaseFn = (t) => t * t;
export const power1Out: EaseFn = (t) => 1 - (1 - t) * (1 - t);
export const power2InOut: EaseFn = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
export const power1InOut: EaseFn = (t) =>
  t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
export const linear: EaseFn = (t) => t;

/** GSAP `power3.out` as a cubic bezier, used for ScrollTrigger scrub catch-up. */
export const POWER3_OUT_BEZIER = [0.215, 0.61, 0.355, 1] as const;

/** GSAP `elastic.out(amplitude, period)` — port of gsap-core `_configElastic`. */
export function elasticOut(amplitude = 1, period = 0.3): EaseFn {
  const p1 = amplitude >= 1 ? amplitude : 1;
  let p2 = period / (amplitude < 1 ? amplitude : 1);
  const p3 = (p2 / TWO_PI) * (Math.asin(1 / p1) || 0);
  p2 = TWO_PI / p2;
  return (p) =>
    p === 1 ? 1 : p1 * 2 ** (-10 * p) * Math.sin((p - p3) * p2) + 1;
}

/** GSAP `back.out(overshoot)`. */
export function backOut(overshoot = 1.70158): EaseFn {
  return (p) => {
    if (!p) return 0;
    const q = p - 1;
    return q * q * ((overshoot + 1) * q + overshoot) + 1;
  };
}

/** easing-utils `easeOutCubic`. */
export const easeOutCubic: EaseFn = (t) => {
  const q = t - 1;
  return q * q * q + 1;
};

export const clamp = (min: number, max: number, v: number) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
