"use client";

import { type MotionValue, motion, useTransform } from "framer-motion";
import { type ElementType, useEffect, useRef, useState } from "react";
import { useScrollRange } from "@/hooks/use-scroll-range";
import { useScrub } from "@/hooks/use-scrub";
import { power2InOut } from "@/lib/ease";
import { cn } from "@/lib/utils";

interface TextClipRevealProps {
  as?: ElementType;
  className?: string;
  text: string;
}

const STAGGER = 0.08;
const DURATION = 0.8;

function Line({
  words,
  index,
  total,
  progress,
}: {
  words: string[];
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const timeline = DURATION + (total - 1) * STAGGER;
  const y = useTransform(progress, (p) => {
    const local = (p * timeline - index * STAGGER) / DURATION;
    const t = Math.min(1, Math.max(0, local));
    return `${(1 - power2InOut(t)) * 100}%`;
  });
  return (
    <span className="block overflow-hidden">
      <motion.span className="block" style={{ y }}>
        {words.join(" ")}
      </motion.span>
    </span>
  );
}

/**
 * Port of gsap-motion `TextClipReveal`: text split into lines, each line
 * slides up from beneath its clipping parent, staggered by 0.08, scrubbed
 * between "top bottom" and "center center" (scrub 0.5).
 */
export function TextClipReveal({
  as: Tag = "h2",
  className,
  text,
}: TextClipRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<string[][] | null>(null);
  const words = text.trim().split(/\s+/);

  // Desktop: done when the text's centre reaches mid-screen. Phones: done
  // while it is still low on screen, so it is never read half-clipped.
  const raw = useScrollRange(ref, ({ top, height, vh, vw }) => [
    top - vh,
    top + height / 2 - vh * (vw < 768 ? 0.78 : 0.5),
  ]);
  const progress = useScrub(raw, 0.5);

  useEffect(() => {
    const split = () => {
      const host = measureRef.current;
      if (!host) return;
      const spans = Array.from(host.children) as HTMLElement[];
      const grouped: string[][] = [];
      let lastTop: number | null = null;
      for (const s of spans) {
        const top = s.offsetTop;
        if (lastTop === null || Math.abs(top - lastTop) > 2) {
          grouped.push([]);
          lastTop = top;
        }
        grouped[grouped.length - 1].push(s.textContent ?? "");
      }
      setLines(grouped);
    };
    split();
    const ro = new ResizeObserver(() => {
      setLines(null);
      requestAnimationFrame(split);
    });
    if (ref.current) ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={cn("text-clip-reveal", className)}>
      {lines ? (
        lines.map((l, i) => (
          <Line
            // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional
            key={i}
            words={l}
            index={i}
            total={lines.length}
            progress={progress}
          />
        ))
      ) : (
        <span ref={measureRef} className="invisible">
          {words.map((w, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: words are positional
            <span key={i} className="inline">
              {w}
              {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      )}
    </Tag>
  );
}
