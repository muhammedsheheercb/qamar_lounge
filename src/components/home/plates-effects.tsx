"use client";

import { animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { DishPlate } from "@/components/menu/dish-plate";
import { clamp, elasticOut, power1Out } from "@/lib/ease";
import { createScrub, enterLeaveProgress } from "@/lib/scrub";
import { cn } from "@/lib/utils";

type Pattern = "outline_fill" | "fill_outline";

export interface Plate {
  /** WebGL title, one word per line. */
  text: string;
  pattern: Pattern;
  slug: string;
  name: string;
  /** Optional photo from /public/images/<slug>.jpg. */
  image?: string;
}

const EASE = elasticOut(0.9, 0.75);
const DURATION = 1.8;
const OFFSETS_LG: [number, number][] = [
  [20, 30],
  [-20, -5],
  [-20, 43],
  [-34, 10],
  [108, -15],
  [44, 5],
];
const OFFSETS_SM: [number, number][] = [
  [10, 0],
  [0, 10],
  [40, 50],
  [-25, 50],
  [0, 100],
  [50, 10],
];
const DEFAULT_PLATE = 4;

type Stop = { stop: () => void };

/**
 * Six signature plates over full-viewport WebGL wobble text.
 * Hovering a plate spins/scales it and slides its name in; scrolling rotates
 * the plates and moves the text through the viewport.
 */
export function PlatesEffects({ plates }: { plates: Plate[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState(OFFSETS_LG);

  useEffect(() => {
    const update = () =>
      setOffsets(window.innerWidth > 639 ? OFFSETS_LG : OFFSETS_SM);
    update();
    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(update, 100);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, []);

  // Hover spin/scale + bobbing arrows + scroll rotation (DOM only).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const plateEls = Array.from(root.querySelectorAll<HTMLElement>(".plate"));
    const rotation = new Map<HTMLElement, number>();
    const tweens = new Map<HTMLElement, Stop>();
    const cleanups: (() => void)[] = [];

    const tweenPlate = (
      el: HTMLElement,
      scale: number,
      rotate: number,
      duration: number,
    ) => {
      tweens.get(el)?.stop();
      tweens.set(el, animate(el, { scale, rotate }, { duration, ease: EASE }));
      rotation.set(el, rotate);
    };
    const arrowOf = (el: HTMLElement) =>
      el
        .closest(".plate-outer-container")
        ?.querySelector<HTMLElement>(".hover-arrow-inner");

    for (const el of plateEls) {
      rotation.set(el, 0);
      const outer = el.closest<HTMLElement>(".plate-outer-container");
      const enter = () => {
        if (outer) outer.style.zIndex = "1";
        const arrow = arrowOf(el);
        if (arrow)
          animate(
            arrow,
            { opacity: 0, scale: 0 },
            { duration: 0.45, ease: [0, 0, 0.58, 1] },
          );
        tweenPlate(el, 1.15, (rotation.get(el) ?? 0) + 90, DURATION);
      };
      const leave = () => {
        if (outer) outer.style.zIndex = "";
        const arrow = arrowOf(el);
        if (arrow)
          animate(
            arrow,
            { opacity: 1, scale: 1 },
            { duration: 0.45, ease: EASE },
          );
        tweenPlate(el, 1, (rotation.get(el) ?? 0) - 90, 0.9);
      };
      el.addEventListener("mouseenter", enter);
      el.addEventListener("mouseleave", leave);
      cleanups.push(() => {
        el.removeEventListener("mouseenter", enter);
        el.removeEventListener("mouseleave", leave);
      });
    }

    // Arrows: placed on a circle around the plate, bobbing outwards (yoyo .5s).
    const placeArrows = () => {
      for (const arrow of root.querySelectorAll<HTMLElement>(".hover-arrow")) {
        const parent = arrow.parentElement;
        if (!parent) continue;
        const r = (parent.getBoundingClientRect().width + 114 + 50) / 2;
        const deg = Number.parseFloat(getComputedStyle(arrow).rotate) || 0;
        const a = ((deg - 90) * Math.PI) / 180;
        const from = [r * Math.cos(a), r * Math.sin(a)];
        const to = [(r + 20) * Math.cos(a), (r + 20) * Math.sin(a)];
        const anim = animate(0, 1, {
          duration: 0.5,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
          repeatType: "reverse",
          onUpdate: (t) => {
            arrow.style.translate = `${from[0] + (to[0] - from[0]) * t}px ${from[1] + (to[1] - from[1]) * t}px`;
          },
        });
        cleanups.push(() => anim.stop());
      }
    };
    placeArrows();

    // Scroll: each plate image rotates ±200deg (default power1.out) with a random scrub 0–2s.
    const scrubs = Array.from(
      root.querySelectorAll<HTMLElement>(".plate .plate-target"),
    ).map((img) => {
      const dir = Math.random() < 0.5 ? 200 : -200;
      return createScrub(
        Math.random() * 2,
        (p) => {
          img.style.rotate = `${power1Out(p) * dir}deg`;
        },
        enterLeaveProgress(root),
      );
    });
    const onScroll = () => {
      const p = enterLeaveProgress(root);
      for (const s of scrubs) s.set(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    cleanups.push(() => {
      window.removeEventListener("scroll", onScroll);
      for (const s of scrubs) s.stop();
    });

    return () => {
      for (const c of cleanups) c();
      for (const t of tweens.values()) t.stop();
    };
  }, []);

  // WebGL wobble text.
  useEffect(() => {
    const root = rootRef.current;
    const section = document.getElementById("plates-scene-section");
    if (!root || !section) return;
    let disposed = false;
    let teardown = () => {};

    const build = async () => {
      const [{ WebGLScene }, { WobbleText }] = await Promise.all([
        import("@/lib/webgl/scene"),
        import("@/lib/webgl/wobble-text"),
      ]);
      if (disposed) return;
      const gl = WebGLScene.acquire();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sectionHeight = section.getBoundingClientRect().height;
      const outline = vw >= 1024 ? 2 : 1;
      const fontSize = clamp(150, 400, 0.16 * vw);
      const texts: InstanceType<typeof WobbleText>[] = [];
      const plateEls = Array.from(root.querySelectorAll<HTMLElement>(".plate"));
      const moveTweens = new WeakMap<object, Stop>();
      const local: (() => void)[] = [];
      let ready = 0;
      let active: number | undefined;

      const slideOut = (index: number | undefined) => {
        if (index === undefined) return;
        const t = texts[index];
        for (const m of t.meshes) {
          moveTweens.get(m)?.stop();
          moveTweens.set(
            m,
            animate(
              m.position.x,
              -0.5 * window.innerWidth - 1.1 * t.totalWidth,
              {
                duration: DURATION,
                ease: EASE,
                onUpdate: (x) => {
                  m.position.x = x;
                },
              },
            ),
          );
        }
      };
      const slideIn = (index: number) => {
        const t = texts[index];
        for (const m of t.meshes) {
          const meta = t.meta.get(m);
          if (!meta) continue;
          moveTweens.get(m)?.stop();
          moveTweens.set(
            m,
            animate(meta.initialPosition.x, meta.defaultPosition.x, {
              duration: DURATION,
              ease: EASE,
              onUpdate: (x) => {
                m.position.x = x;
              },
            }),
          );
        }
      };
      const activate = (index: number) => {
        if (index === active) return;
        slideOut(active);
        active = index;
        slideIn(index);
      };

      const startScroll = () => {
        const all = texts.flatMap((t) =>
          t.meshes.map((m) => {
            const base =
              (t.meta.get(m)?.initialPosition.y ?? 0) + 0.3 * m.fontSize;
            return {
              m,
              from: base - vh / 2 - sectionHeight / 2,
              to: base + vh / 2 + sectionHeight / 2,
            };
          }),
        );
        const scrub = createScrub(
          0.3,
          (p) => {
            for (const { m, from, to } of all)
              m.position.y = from + (to - from) * p;
          },
          enterLeaveProgress(root),
        );
        const onScroll = () => scrub.set(enterLeaveProgress(root));
        window.addEventListener("scroll", onScroll, { passive: true });
        local.push(() => {
          window.removeEventListener("scroll", onScroll);
          scrub.stop();
        });
      };

      plates.forEach((plate, index) => {
        const text = new WobbleText(plate.text.toUpperCase(), (n) => {
          const even = n % 2 === 0;
          const { primary, secondary } = WobbleText.colors;
          if (plate.pattern === "outline_fill") {
            return {
              fontSize,
              font: "/fonts/Krisha-Regular.woff",
              color: even ? secondary : primary,
              outlineColor: even ? primary : undefined,
              outlineWidth: even ? outline : undefined,
            };
          }
          return {
            fontSize,
            font: "/fonts/Krisha-Regular.woff",
            color: even ? primary : secondary,
            outlineColor: even ? undefined : primary,
            outlineWidth: even ? undefined : outline,
          };
        });
        texts.push(text);
        text.onReady = () => {
          for (const m of text.meshes) {
            const meta = text.meta.get(m);
            const x = 0.5 * vw + 1.1 * text.totalWidth;
            m.position.x = x;
            if (meta) meta.initialPosition.x = x;
          }
          ready += 1;
          if (ready === plates.length && !disposed) {
            activate(DEFAULT_PLATE);
            startScroll();
          }
        };
        gl.scene.add(...text.meshes);
        const el = plateEls[index];
        if (el) {
          const enter = () => activate(index);
          el.addEventListener("mouseenter", enter);
          local.push(() => el.removeEventListener("mouseenter", enter));
        }
      });

      local.push(
        gl.onTick((dr) => {
          for (const t of texts) t.advance(dr);
        }),
      );

      teardown = () => {
        for (const l of local) l();
        for (const t of texts) {
          for (const m of t.meshes) moveTweens.get(m)?.stop();
          gl.scene.remove(...t.meshes);
          t.dispose();
        }
        WebGLScene.release();
      };
    };

    let lastWidth = window.innerWidth;
    let timer: number | undefined;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        teardown();
        teardown = () => {};
        void build();
      }, 100);
    };
    void build();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      teardown();
    };
  }, [plates]);

  return (
    <div
      ref={rootRef}
      className="plates-scene grid h-[160vw] grid-cols-3! grid-rows-2! gap-0! sm:h-[76vw] sm:grid-cols-2! sm:grid-rows-3!"
    >
      {plates.map((plate, i) => {
        const o = i + 1;
        const [x, y] = offsets[i];
        return (
          <div
            key={plate.text}
            className={cn(
              "plate-outer-container flex items-center justify-center overflow-visible",
              o === 2 && "opacity-0 sm:opacity-100",
            )}
          >
            <div className="relative h-full w-full">
              <div
                className={cn(
                  "absolute flex items-center justify-center",
                  o % 2 === 0 && "right-0",
                )}
                style={{ transform: `translate(${x}%,${y}%)` }}
              >
                <div className="relative aspect-square w-[199px] sm:w-[22vw]">
                  {(i === 0 || i === 3) && (
                    <div
                      className={cn(
                        "hover-arrow pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center",
                        i === 0
                          ? "rotate-[55deg] sm:rotate-[-10deg]"
                          : "rotate-[150deg] sm:rotate-[200deg]",
                      )}
                    >
                      <div className="hover-arrow-inner">
                        {/* biome-ignore lint/performance/noImgElement: vector arrow */}
                        <img
                          className="block h-auto w-12 lg:w-16 xl:w-20"
                          src="/icons/arrow-fat-straight.svg"
                          loading="lazy"
                          width={69}
                          height={140}
                          alt=""
                        />
                      </div>
                    </div>
                  )}
                  <div
                    className="plate h-full w-full"
                    data-index={i}
                    data-pattern={plate.pattern}
                    data-text={plate.text}
                  >
                    <div className="img-wrapper plate-target h-full w-full">
                      <DishPlate
                        image={plate.image}
                        alt={plate.name}
                        sizes="(max-width: 768px) 199px, 22vw"
                      />
                      <span className="sr-only">{plate.name}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
