"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { useEffect, useRef, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

type Scene = import("@/lib/webgl/burger-scene").BurgerScene;

/** Each step names the layer(s) it is about (0 = bottom bun … 6 = top bun). */
const STEPS = [
  {
    title: "Toasted bun",
    label: "Toasted bun",
    layers: [6, 0],
    text: "A soft sesame bun, toasted top and bottom so it holds everything in.",
  },
  {
    title: "House sauce",
    label: "House sauce",
    layers: [5],
    text: "Our own house sauce, spread generously under the lid.",
  },
  {
    title: "100% beef patty",
    label: "100% beef",
    layers: [3],
    text: "A 100% beef patty. Go double if you are properly hungry.",
  },
  {
    title: "Melted cheese",
    label: "Cheese",
    layers: [4],
    text: "A slice of cheese melted over the beef, right to the edges.",
  },
  {
    title: "Fresh & crunchy",
    label: "Lettuce & tomato",
    layers: [1, 2],
    text: "Crisp lettuce and ripe tomato to cut through all that richness.",
  },
];

const POSTER = {
  src: "/images/photos/burger-render.png",
  width: 720,
  height: 960,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * "Built layer by layer": a pinned section where scrolling pulls a 3D Qamar
 * beef burger apart layer by layer, walks through each layer beside it and
 * puts it back together. three.js loads only near the viewport; a still
 * render shows until then (and without WebGL).
 */
export function BurgerAnatomy({ price }: { price: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const stepRef = useRef(0);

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
      sceneRef.current?.set(split, -0.5 + p * Math.PI * 1.1, STEPS[s].layers);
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
      import("@/lib/webgl/burger-scene")
        .then(({ BurgerScene }) => {
          if (disposed) return;
          let scene: Scene;
          try {
            scene = new BurgerScene(canvas, {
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
            // Keep the label inside the canvas on narrow screens.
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
      className="block-anatomy scheme-olive relative h-[420vh] bg-paper"
      aria-labelledby="anatomy-title"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_45%,rgb(228_203_146/0.2),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="container relative grid h-full grid-rows-[minmax(0,1fr)_auto] items-center gap-y-2 pt-20 pb-24 lg:grid-rows-1 lg:py-0">
          <div
            ref={wrapRef}
            className="relative col-span-12 h-full max-h-[52vh] w-full lg:order-2 lg:col-span-6 lg:col-start-7 lg:h-[86vh] lg:max-h-none"
            role="img"
            aria-label={`A 3D Qamar beef burger coming apart layer by layer; now showing: ${current.title}`}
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
              Anatomy of the Qamar burger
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
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="h4">{s.title}</span>
                </li>
              ))}
            </ol>
            <p className="h5 mt-3 flex items-baseline gap-2 text-ink lg:hidden">
              <span className="font-heading text-sm text-olive">
                {String(step + 1).padStart(2, "0")} /{" "}
                {String(STEPS.length).padStart(2, "0")}
              </span>
              {current.title}
            </p>
            <p className="mt-3 min-h-[3em] max-w-md text-ink-soft lg:mt-6">
              {current.text}
            </p>
            <p className="mt-4 text-sm text-ink lg:mt-6">
              Beef Burger · from {price}, served with chips ·{" "}
              <Link
                href={`${ROUTES.menu}#burgers`}
                className="text-olive underline-offset-4 hover:underline"
              >
                See all burgers
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
