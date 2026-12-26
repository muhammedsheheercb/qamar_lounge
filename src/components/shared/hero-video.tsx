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
 * Full-bleed hero video engineered for instant iOS Safari autoplay with zero
 * native play-button overlay:
 * - Injects the raw `<video>` tag with literal `autoplay muted loop playsinline
 *   webkit-playsinline` attributes in SSR HTML so iOS Safari never sees an
 *   unmuted `<video>` before React hydration.
 * - Uses `pointer-events-none` + WebKit media-control CSS rules so the iPhone
 *   play icon never appears (even in Low Power Mode).
 * - Starts automatically on load, buffers, or first touch, and pauses off-screen.
 */
export function HeroVideo({ src, poster, className }: HeroVideoProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const isDirectFile = /\.(mp4|webm)$/i.test(src);
  const mp4Src = isDirectFile ? src : `${src}.mp4`;
  const webmSrc = isDirectFile ? null : `${src}.webm`;
  const resolvedPoster =
    poster ?? (isDirectFile ? undefined : `${src}-poster.jpg`);

  useEffect(() => {
    const host = hostRef.current;
    const v = host?.querySelector("video");
    if (!v) return;

    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;

    const tryPlay = () => {
      if (!visible || reduced.matches || document.hidden) {
        v.pause();
        return;
      }
      v.muted = true;
      const promise = v.play();
      if (promise) promise.catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        tryPlay();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(v);

    tryPlay();
    v.addEventListener("loadedmetadata", tryPlay);
    v.addEventListener("canplay", tryPlay);

    const onFirstGesture = () => tryPlay();
    window.addEventListener("touchstart", onFirstGesture, {
      passive: true,
      once: true,
    });
    window.addEventListener("pointerdown", onFirstGesture, {
      passive: true,
      once: true,
    });

    reduced.addEventListener("change", tryPlay);
    document.addEventListener("visibilitychange", tryPlay);

    return () => {
      io.disconnect();
      v.removeEventListener("loadedmetadata", tryPlay);
      v.removeEventListener("canplay", tryPlay);
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("pointerdown", onFirstGesture);
      reduced.removeEventListener("change", tryPlay);
      document.removeEventListener("visibilitychange", tryPlay);
    };
  }, []);

  const posterAttr = resolvedPoster ? ` poster="${resolvedPoster}"` : "";
  const sourcesHtml = webmSrc
    ? `<source src="${mp4Src}" type="video/mp4" /><source src="${webmSrc}" type="video/webm" />`
    : `<source src="${mp4Src}" type="${mp4Src.endsWith(".webm") ? "video/webm" : "video/mp4"}" />`;

  const videoMarkup = `<video class="hero-video pointer-events-none h-full w-full object-cover object-center" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture preload="auto" tabindex="-1" aria-hidden="true"${posterAttr}>${sourcesHtml}</video>`;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={cn("pointer-events-none overflow-hidden", className)}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: literal muted/playsinline attributes required in SSR HTML for iOS Safari autoplay
      dangerouslySetInnerHTML={{ __html: videoMarkup }}
    />
  );
}
