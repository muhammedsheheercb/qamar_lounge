"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Still render of the same model: shown until WebGL is ready, and if it never is. */
const POSTER = {
  src: "/images/photos/shisha-render.png",
  width: 720,
  height: 1200,
};

type Scene = import("@/lib/webgl/shisha-scene").ShishaScene;

/**
 * Premium 3D shisha (three.js, fetched only when the section nears the
 * viewport). Turns on its own, can be dragged sideways (vertical swipes still
 * scroll the page), tilts towards the mouse and plays a one-off entrance.
 * Pauses off-screen and in background tabs, drops to a low-power mode on
 * small or coarse-pointer screens and with Save-Data, and renders one still
 * frame under prefers-reduced-motion.
 */
export function Shisha3D({ className }: { className?: string }) {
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

    const boot = () =>
      import("@/lib/webgl/shisha-scene")
        .then(({ ShishaScene }) => {
          if (disposed) return;
          let scene: Scene;
          try {
            scene = new ShishaScene(canvas, { lowPower, still });
          } catch {
            return; // No WebGL: the still render stays.
          }
          sceneRef.current = scene;
          const fit = () => {
            const r = wrap.getBoundingClientRect();
            scene.resize(r.width, r.height);
          };
          fit();
          const ro = new ResizeObserver(fit);
          ro.observe(wrap);

          let visible = false;
          let entered = false;
          const sync = () => {
            if (visible && !document.hidden) scene.start();
            else scene.stop();
          };
          const io = new IntersectionObserver(
            ([entry]) => {
              visible = entry.isIntersecting;
              if (visible && !entered && entry.intersectionRatio > 0.25) {
                entered = true;
                scene.playEntrance();
              }
              sync();
            },
            { threshold: [0, 0.25] },
          );
          io.observe(wrap);
          document.addEventListener("visibilitychange", sync);
          setReady(true);
          setInteractive(!still);

          cleanup = () => {
            ro.disconnect();
            io.disconnect();
            document.removeEventListener("visibilitychange", sync);
            scene.dispose();
            sceneRef.current = null;
          };
        })
        .catch(() => {});

    // Fetch three.js only when the section is about to be seen.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void boot();
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(wrap);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  // Pointer: mouse hover tilts; a horizontal drag (mouse or touch) spins.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !interactive) return;
    let dragging = false;
    let lastX = 0;
    const onMove = (e: PointerEvent) => {
      const scene = sceneRef.current;
      if (!scene) return;
      if (dragging) {
        scene.drag(e.clientX - lastX);
        lastX = e.clientX;
        return;
      }
      if (e.pointerType !== "mouse") return;
      const r = wrap.getBoundingClientRect();
      scene.pointer(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1,
      );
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
    const onLeave = () => sceneRef.current?.pointer(0, 0);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);
    wrap.addEventListener("pointerleave", onLeave);
    return () => {
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, [interactive]);

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative aspect-[3/5] w-full select-none",
        interactive && "cursor-grab touch-pan-y active:cursor-grabbing",
        className,
      )}
      role="img"
      aria-label="A 3D brass and crystal shisha with glowing coals and drifting smoke"
    >
      <div
        className="pointer-events-none absolute inset-x-[10%] bottom-[4%] h-[18%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(228,203,146,0.3),transparent)] blur-xl"
        aria-hidden="true"
      />
      <Image
        src={POSTER.src}
        width={POSTER.width}
        height={POSTER.height}
        alt=""
        sizes="(min-width: 1024px) 30vw, 60vw"
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-700",
          ready ? "opacity-0" : "opacity-100",
        )}
      />
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full transition-opacity duration-1000",
          ready ? "opacity-100" : "opacity-0",
        )}
      />
      {interactive && (
        <p
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 text-center font-heading text-sm tracking-[0.2em] text-ink/70 uppercase transition-opacity duration-700",
            dragged ? "opacity-0" : "opacity-100",
          )}
          aria-hidden="true"
        >
          ← Drag to turn →
        </p>
      )}
    </div>
  );
}
