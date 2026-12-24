"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Scene = import("@/lib/webgl/hero-shisha-scene").HeroShishaScene;

/**
 * Full-stage hero 3D luxury shisha centerpiece (no static image fallback).
 * Features photorealistic cut-crystal & brushed-gold materials, incandescent
 * coconut coals, bubbling water, purge-valve wisps, and volumetric FBM smoke.
 */
export function HeroShisha3D({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [dragged, setDragged] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let disposed = false;
    let cleanup = () => {};

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;
    const lowPower =
      saveData ||
      window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const still = reduced || saveData;

    void import("@/lib/webgl/hero-shisha-scene")
      .then(({ HeroShishaScene }) => {
        if (disposed) return;
        let scene: Scene;
        try {
          scene = new HeroShishaScene(canvas, { lowPower, still });
        } catch {
          return;
        }
        sceneRef.current = scene;

        const fit = () => {
          const r = wrap.getBoundingClientRect();
          scene.resize(r.width, r.height);
        };
        fit();
        const ro = new ResizeObserver(fit);
        ro.observe(wrap);

        // Sync cinematic dolly-in & smoke bloom with the HeroLoader curtain
        const entranceTimer = window.setTimeout(() => {
          scene.playEntrance();
        }, 2150);

        const onScroll = () => {
          const h = window.innerHeight || 1;
          scene.scroll(window.scrollY / h);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        let visible = true;
        const sync = () => {
          if (visible && !document.hidden) scene.start();
          else scene.stop();
        };
        const io = new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            sync();
          },
          { rootMargin: "120px 0px" },
        );
        io.observe(wrap);
        document.addEventListener("visibilitychange", sync);
        sync();
        setReady(true);
        setInteractive(!still);

        cleanup = () => {
          window.clearTimeout(entranceTimer);
          window.removeEventListener("scroll", onScroll);
          ro.disconnect();
          io.disconnect();
          document.removeEventListener("visibilitychange", sync);
          scene.dispose();
          sceneRef.current = null;
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  // Viewport pointer parallax + drag-to-spin on canvas
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !interactive) return;
    let dragging = false;
    let lastX = 0;

    const onWindowMove = (e: PointerEvent) => {
      const scene = sceneRef.current;
      if (!scene || dragging || e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      scene.pointer(nx, ny);
    };

    const onWrapMove = (e: PointerEvent) => {
      const scene = sceneRef.current;
      if (!scene || !dragging) return;
      scene.drag(e.clientX - lastX);
      lastX = e.clientX;
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      wrap.setPointerCapture(e.pointerId);
      setDragged(true);
    };

    const onUp = () => {
      dragging = false;
    };

    window.addEventListener("pointermove", onWindowMove, { passive: true });
    wrap.addEventListener("pointermove", onWrapMove);
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    return () => {
      window.removeEventListener("pointermove", onWindowMove);
      wrap.removeEventListener("pointermove", onWrapMove);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
    };
  }, [interactive]);

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative h-full w-full select-none",
        interactive && "cursor-grab touch-pan-y active:cursor-grabbing",
        className,
      )}
      role="img"
      aria-label="Interactive 3D brass and crystal shisha with glowing coals and rising smoke"
    >
      {/* Warm luxury obsidian-gold spotlight aura behind the 3D shisha */}
      <div
        aria-hidden="true"
        className="hero-shisha-aura pointer-events-none absolute top-[54%] left-1/2 h-[68%] w-[min(78vw,46rem)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(212_178_116_/_0.22),rgb(212_137_92_/_0.09)_46%,transparent_76%)] blur-3xl"
      />
      {/* Subtle architectural concentric gold halo behind the 3D silhouette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[54%] left-1/2 h-[min(64vh,34rem)] w-[min(64vh,34rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20 shadow-[0_0_90px_-20px_rgb(200_166_106_/_0.25)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[54%] left-1/2 h-[min(76vh,42rem)] w-[min(76vh,42rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10"
      />
      <canvas
        ref={canvasRef}
        className={cn(
          "relative z-[1] h-full w-full transition-opacity duration-1000",
          ready ? "opacity-100" : "opacity-0",
        )}
      />
      {interactive && (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-10 left-1/2 z-[2] -translate-x-1/2 rounded-full border border-gold/30 bg-paper/60 px-4 py-1.5 font-heading text-xs tracking-[0.26em] text-gold-light/90 uppercase backdrop-blur-md transition-opacity duration-700 md:bottom-12",
            dragged ? "opacity-0" : "opacity-90",
          )}
        >
          ← Drag to explore 360° →
        </span>
      )}
    </div>
  );
}
