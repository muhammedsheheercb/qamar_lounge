"use client";

import {
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useVelocity,
} from "framer-motion";
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  /** "ltr" moves content to the right, "rtl" to the left. */
  direction: "ltr" | "rtl";
  /** Pixels per frame (at 60fps). */
  speed?: number;
  /** Multiplier applied to the scroll velocity (px/s). */
  velocity?: number;
  /** Initial horizontal offset of the whole row (e.g. "-10%"). */
  offset?: string;
}

/**
 * Port of @owowagency/gsap-motion `Marquee`: a seamless, infinitely wrapping
 * row whose speed is boosted by the page scroll velocity.
 */
export function Marquee({
  children,
  className,
  direction,
  speed = 0.75,
  velocity = 0,
  offset,
}: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [trackWidth, setTrackWidth] = useState<number>();
  const innerWidth = useRef(0);
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const root = rootRef.current;
      const inner = innerRef.current;
      if (!root || !inner) return;
      const rw = root.getBoundingClientRect().width;
      const iw = inner.getBoundingClientRect().width;
      if (!rw || !iw) return;
      innerWidth.current = iw;
      const total = rw + iw;
      let width = iw;
      let count = 1;
      while (width <= total) {
        width += iw;
        count += 1;
      }
      setCopies(count);
      setTrackWidth(width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (rootRef.current) ro.observe(rootRef.current);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    const iw = innerWidth.current;
    const outer = outerRef.current;
    if (!iw || !outer) return;
    const deltaRatio = delta / (1000 / 60);
    const v = scrollVelocity.get() * velocity;
    const b = direction === "ltr" ? -1 : 1;
    const w = direction === "ltr" ? -Math.abs(v) : Math.abs(v);
    const step = (speed * -b - w) * deltaRatio;
    // gsap.utils.wrap(0, -iw)
    const range = -iw;
    const raw = x.get() + step;
    const wrapped = ((((raw - 0) % range) + range) % range) + 0;
    const next = Math.floor(wrapped * 1000) / 1000;
    x.set(next);
    outer.style.transform = `translate3d(${next}px, 0, 0)`;
  });

  return (
    <div
      ref={rootRef}
      className={className}
      style={offset ? { translate: `${offset} 0` } : undefined}
    >
      <div
        ref={outerRef}
        className="owow-marquee-outer flex flex-nowrap"
        style={{ width: trackWidth }}
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: static clones of identical content
            key={i}
            ref={i === 0 ? innerRef : undefined}
            className={cn("owow-marquee-inner inline-flex")}
            aria-hidden={i > 0 ? true : undefined}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
