/**
 * ScrollTrigger-style scrub: `set(target)` makes the value glide towards
 * `target`, settling in about `seconds`; `seconds <= 0` applies instantly.
 * One frame-synced rAF loop chases the latest target (no tween restarts on
 * every scroll event), so it stays smooth on phones too.
 */
export function createScrub(
  seconds: number,
  onUpdate: (v: number) => void,
  initial = 0,
) {
  let value = initial;
  let target = initial;
  let raf = 0;
  let last = 0;
  const tau = Math.max(seconds, 0.001) / 4;
  onUpdate(value);
  const loop = (now: number) => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    value += (target - value) * (1 - Math.exp(-dt / tau));
    if (Math.abs(target - value) < 1e-4) {
      value = target;
      onUpdate(value);
      raf = 0;
      return;
    }
    onUpdate(value);
    raf = requestAnimationFrame(loop);
  };
  return {
    set(next: number) {
      target = next;
      if (seconds <= 0) {
        value = next;
        onUpdate(value);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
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
