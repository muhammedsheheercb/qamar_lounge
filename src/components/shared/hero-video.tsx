"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface HeroVideoProps {
  /** Direct video path (e.g. `/videos/clip.mp4`) or base path without extension. */
  src: string;
  /** Optional poster image shown while the first video frame loads. */
  poster?: string;
  className?: string;
}

/**
 * Looping muted hero video that plays smoothly on desktop & mobile, pauses
 * automatically off-screen / in background tabs, and respects reduced motion.
 */
export function HeroVideo({ src, poster, className }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const isDirectFile = /\.(mp4|webm)$/i.test(src);
  const resolvedPoster =
    poster ?? (isDirectFile ? undefined : `${src}-poster.jpg`);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;

    const sync = () => {
      if (visible && !reduced.matches && !document.hidden) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(v);
    sync();

    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <video
      ref={ref}
      poster={resolvedPoster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      tabIndex={-1}
      aria-hidden="true"
      className={cn("h-full w-full object-cover", className)}
    >
      {isDirectFile ? (
        <source
          src={src}
          type={src.endsWith(".webm") ? "video/webm" : "video/mp4"}
        />
      ) : (
        <>
          <source src={`${src}.webm`} type="video/webm" />
          <source src={`${src}.mp4`} type="video/mp4" />
        </>
      )}
    </video>
  );
}
