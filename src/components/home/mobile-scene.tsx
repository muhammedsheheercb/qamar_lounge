"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { clamp, power1In } from "@/lib/ease";
import { createScrub, enterLeaveProgress } from "@/lib/scrub";

/**
 * WebGL wobble text moving through the section behind its media, which rises
 * into place (power1.in, scrub 1, once).
 */
export function MobileScene({
  text,
  color,
  children,
}: {
  text: string;
  /** CSS colour for the WebGL text. */
  color?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Phone rise: y .5vh → 0 from section "top bottom" to root "center center".
  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const section = root?.closest(".section-mobile-app");
    if (!root || !content || !section) return;
    let done = false;
    let vh = window.innerHeight;
    const scrub = createScrub(1, (p) => {
      content.style.translate = `0 ${0.5 * vh * (1 - power1In(p))}px`;
    });
    const progress = () => {
      const start = section.getBoundingClientRect().top + window.scrollY - vh;
      const r = root.getBoundingClientRect();
      const end = r.top + window.scrollY + r.height / 2 - vh / 2;
      return Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    };
    const onScroll = () => {
      if (done) return;
      const p = progress();
      scrub.set(p);
      if (p >= 1) done = true;
    };
    const onResize = () => {
      vh = window.innerHeight;
      onScroll();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      scrub.stop();
    };
  }, []);

  // WebGL text.
  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    const section = root?.closest<HTMLElement>(".section-mobile-app");
    if (!root || !content || !section) return;
    let disposed = false;
    let teardown = () => {};

    const build = async () => {
      const [{ WebGLScene }, { WobbleText }, { Vector3, Color }] =
        await Promise.all([
          import("@/lib/webgl/scene"),
          import("@/lib/webgl/wobble-text"),
          import("three"),
        ]);
      if (disposed) return;
      const gl = WebGLScene.acquire();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sectionH = section.getBoundingClientRect().height;
      const c = content.getBoundingClientRect();
      const lg = vw >= 1024;
      const xl = vw >= 1280;
      const landscape = window.matchMedia("(orientation: landscape)").matches;
      let x = 0;
      let y = 40;
      if (lg) {
        x = -0.5 * vw + c.left;
        y = 0;
      }
      if (!lg && landscape) y = 0;
      const fontSize = xl ? 240 : clamp(150, 190, 0.25 * vw);
      const wobble = new WobbleText(
        text.toUpperCase(),
        () => ({
          fontSize,
          font: "/fonts/Krisha-Regular.woff",
          color: color ? new Color(color) : undefined,
        }),
        new Vector3(x, y, 0),
      );
      gl.scene.add(...wobble.meshes);
      const local: (() => void)[] = [];

      wobble.onReady = () => {
        const items = wobble.meshes.map((m) => {
          let o = wobble.meta.get(m)?.initialPosition.y ?? 0;
          if (!lg) o += c.height / 2;
          return {
            m,
            from: o - vh / 2 - sectionH / 2,
            to: o + vh / 2 + sectionH / 2,
          };
        });
        const scrub = createScrub(
          0.3,
          (p) => {
            for (const { m, from, to } of items)
              m.position.y = from + (to - from) * p;
          },
          enterLeaveProgress(section),
        );
        const onScroll = () => scrub.set(enterLeaveProgress(section));
        window.addEventListener("scroll", onScroll, { passive: true });
        local.push(() => {
          window.removeEventListener("scroll", onScroll);
          scrub.stop();
        });
      };
      local.push(gl.onTick((dr) => wobble.advance(dr)));

      teardown = () => {
        for (const l of local) l();
        gl.scene.remove(...wobble.meshes);
        wobble.dispose();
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
  }, [text, color]);

  return (
    <div ref={rootRef}>
      <div ref={contentRef}>{children}</div>
    </div>
  );
}
