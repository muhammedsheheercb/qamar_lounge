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
 * Looping muted hero video tuned for iOS Safari, Android, and desktop.
 * - Lists H.264 MP4 first so iPhone Safari starts immediately without stalling on WebM.
 * - Sets `muted`, `defaultMuted`, and `playsinline`/`webkit-playsinline` directly on the DOM node.
 * - Retries playback on `loadeddata`/`canplay` and on first touch (for iPhone Low Power Mode).
 * - Pauses off-screen / in background tabs and respects `prefers-reduced-motion`.
 */
export function HeroVideo({ src, poster, className }: HeroVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const isDirectFile = /\.(mp4|webm)$/i.test(src);
  const resolvedPoster =
    poster ?? (isDirectFile ? undefined : `${src}-poster.jpg`);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;

    // iOS Safari strictly requires these properties & attributes before play()
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");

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

    // Trigger playback immediately and as soon as iOS buffers the first frame
    tryPlay();
    v.addEventListener("loadedmetadata", tryPlay);
    v.addEventListener("canplay", tryPlay);

    // Fallback for iPhone Low Power Mode where autoplay waits for first gesture
    const onFirstGesture = () => {
      tryPlay();
    };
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

  return (
    <video
      ref={ref}
      poster={resolvedPoster}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      disablePictureInPicture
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
          {/* H.264 MP4 first for iOS Safari compatibility */}
          <source src={`${src}.mp4`} type="video/mp4" />
          <source src={`${src}.webm`} type="video/webm" />
        </>
      )}
    </video>
  );
}
