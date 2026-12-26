"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { useEffect, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

type Scene = import("@/lib/webgl/baklava-scene").BaklavaScene;

/**
 * Each step names the layers it is about, by stack position: 0–5 bottom
 * filo, 6 nut filling, 7–12 top filo, 13 syrup, 14 pistachio. The first
 * entry is the one the callout points at.
 */
const STEPS = [
  {
    title: "Paper-thin filo",
    label: "Filo pastry",
    layers: [3, 0, 1, 2, 4, 5],
    text: "Sheet after sheet of paper-thin filo pastry, baked until crisp and golden.",
  },
  {
    title: "Chopped nut filling",
    label: "Nut filling",
    layers: [6],
    text: "A generous layer of chopped nuts at the heart of every piece.",
  },
  {
    title: "More filo on top",
    label: "Top layers",
    layers: [10, 7, 8, 9, 11, 12],
    text: "More filo above the filling, for that shattering first bite.",
  },
  {
    title: "Sweet syrup",
    label: "Syrup",
    layers: [13],
    text: "Finished with a sweet syrup that soaks down through every layer.",
  },
  {
    title: "Crushed pistachio",
    label: "Pistachio",
    layers: [14],
    text: "Crushed pistachio on top, for colour and a little crunch.",
  },
];

const POSTER = {
  src: "/images/photos/baklava-render.png",
  width: 720,
  height: 960,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Built layer by layer": a pinned section where scrolling pulls a 3D piece
 * of Qamar's baklava apart layer by layer, walks through each layer beside
 * it and puts it back together. three.js loads only near the viewport; a
 * still render shows until then (and without WebGL).
 */
export function BaklavaAnatomy({ price }: { price: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const stepRef = useRef(0);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);

  // Scroll → split amount, turn and current step.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = section.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? clamp01(-r.top / span) : 0;
      const split = smooth(0.04, 0.2, p) * (1 - smooth(0.84, 0.97, p));
      const s = Math.min(
        STEPS.length - 1,
        Math.floor(clamp01((p - 0.14) / 0.72) * STEPS.length),
      );
      if (s !== stepRef.current) {
        stepRef.current = s;
        setStep(s);
      }
      sceneRef.current?.set(split, -0.6 + p * Math.PI * 0.9, STEPS[s].layers);
      const c = calloutRef.current;
      if (c) c.style.opacity = split > 0.6 ? "1" : "0";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Lazy three.js scene.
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

    const boot = () =>
      import("@/lib/webgl/baklava-scene")
        .then(({ BaklavaScene }) => {
          if (disposed) return;
          let scene: Scene;
          try {
            scene = new BaklavaScene(canvas, {
              lowPower,
              still: reduced || saveData,
            });
          } catch {
            return; // No WebGL: the still render stays.
          }
          sceneRef.current = scene;
          scene.onAnchor = (x, y) => {
            const c = calloutRef.current;
            if (!c) return;
            // Keep the label inside the canvas.
            const w =
              (c.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
            const max = wrap.clientWidth - 4;
            const cx =
              scene.side === "right"
                ? Math.min(x, max - w)
                : Math.max(x, w + 4);
            c.style.transform = `translate(${cx}px, ${y}px)`;
          };
          const fit = () => {
            const r = wrap.getBoundingClientRect();
            // Narrow screens: the text sits below, so point from the right.
            scene.side = r.width < 640 ? "right" : "left";
            calloutRef.current?.setAttribute("data-side", scene.side);
            scene.resize(r.width, r.height);
          };
          fit();
          const ro = new ResizeObserver(fit);
          ro.observe(wrap);
          window.dispatchEvent(new Event("resize")); // push the current scroll state
          let visible = false;
          const sync = () => {
            if (visible && !document.hidden) scene.start();
            else scene.stop();
          };
          const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            sync();
          });
          io.observe(wrap);
          document.addEventListener("visibilitychange", sync);
          setReady(true);
          cleanup = () => {
            ro.disconnect();
            io.disconnect();
            document.removeEventListener("visibilitychange", sync);
            scene.dispose();
            sceneRef.current = null;
          };
        })
        .catch(() => {});

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        void boot();
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(wrap);
    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  const current = STEPS[step];

  return (
    <section
      ref={sectionRef}
      className="block-anatomy scheme-olive relative -mt-14 h-[230vh] bg-paper sm:-mt-10 md:h-[320vh] lg:mt-0 lg:h-[420vh]"
      aria-labelledby="anatomy-title"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_45%,rgb(228_203_146/0.22),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="container relative flex h-full flex-col justify-center gap-y-3 pt-4 pb-12 lg:grid lg:grid-cols-12 lg:grid-rows-1 lg:items-center lg:gap-x-6 lg:gap-y-2 lg:py-0">
          <div
            ref={wrapRef}
            className="relative h-[40vh] min-h-[17rem] max-h-[24rem] w-full shrink-0 lg:order-2 lg:col-span-6 lg:col-start-7 lg:h-[86vh] lg:max-h-none"
            role="img"
            aria-label={`A 3D piece of baklava coming apart layer by layer; now showing: ${current.title}`}
          >
            <Image
              src={POSTER.src}
              width={POSTER.width}
              height={POSTER.height}
              alt=""
              sizes="(min-width: 1024px) 45vw, 90vw"
              className={cn(
                "pointer-events-none absolute inset-0 h-full w-full object-contain transition-opacity duration-700",
                ready ? "opacity-0" : "opacity-100",
              )}
            />
            <canvas
              ref={canvasRef}
              className={cn(
                "absolute inset-0 h-full w-full transition-opacity duration-700",
                ready ? "opacity-100" : "opacity-0",
              )}
            />
            <div
              ref={calloutRef}
              className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-500"
              aria-hidden="true"
            >
              <div className="absolute right-0 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap [[data-side=right]_&]:right-auto [[data-side=right]_&]:left-0 [[data-side=right]_&]:flex-row-reverse">
                <span className="rounded-full border border-gold/60 bg-paper/80 px-3 py-1 font-heading text-sm tracking-[0.12em] text-ink uppercase backdrop-blur-sm">
                  {current.label}
                </span>
                <span className="h-px w-8 bg-gold md:w-14" />
                <span className="size-2 rounded-full bg-gold" />
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:order-1 lg:col-span-5 lg:col-start-1 xl:col-start-2">
            <p className="h6 flex items-center gap-2 text-terracotta">
              <span
                className="size-1.5 rounded-full bg-terracotta"
                aria-hidden="true"
              />
              Anatomy of our baklava
            </p>
            <h2 id="anatomy-title" className="display-3 mt-3 text-ink lg:mt-4">
              Built layer <span className="text-olive">by layer.</span>
            </h2>
            <ol className="mt-6 hidden border-l border-line lg:block">
              {STEPS.map((s, i) => (
                <li
                  key={s.title}
                  className={cn(
                    "-ml-px flex items-baseline gap-3 border-l-2 py-2 pl-5 transition-colors duration-500",
                    i === step
                      ? "border-olive text-ink"
                      : "border-transparent text-ink/45",
                  )}
                >
                  <span className="font-heading text-sm text-olive">
                    {pad(i + 1)}
                  </span>
                  <span className="h4">{s.title}</span>
                </li>
              ))}
            </ol>
            <p className="h5 mt-3 flex items-baseline gap-2 text-ink lg:hidden">
              <span className="font-heading text-sm text-olive">
                {pad(step + 1)} / {pad(STEPS.length)}
              </span>
              {current.title}
            </p>
            <p className="mt-3 min-h-[3em] max-w-md text-ink-soft lg:mt-6">
              {current.text}
            </p>
            <p className="mt-4 text-sm text-ink lg:mt-6">
              Baklava · {price} ·{" "}
              <Link
                href={`${ROUTES.menu}#baklava`}
                className="text-olive underline-offset-4 hover:underline"
              >
                See all desserts
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
