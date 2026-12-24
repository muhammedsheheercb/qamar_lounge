"use client";

import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { backOut, clamp, easeOutCubic, elasticOut, lerp } from "@/lib/ease";

const SVG_NS = "http://www.w3.org/2000/svg";

const normalize = (min: number, max: number, v: number) =>
  (v - min) / (max - min);
const mapRange = (a: number, b: number, c: number, d: number, v: number) =>
  c + ((v - a) * (d - c)) / (b - a);
const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};
const backOutDefault = (s: number) => {
  // easing-utils easeOutBack(t, 1.2)
  const q = s - 1;
  return q * q * ((1.2 + 1) * q + 1.2) + 1;
};
const normAngle = (a: number) => {
  const r = a % (2 * Math.PI);
  return r < 0 ? r + 2 * Math.PI : r;
};
const angleDiff = (a: number, b: number) => {
  let d = Math.abs(normAngle(a) - normAngle(b));
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d;
};

/**
 * Radiating burst of 3 × 10 gold strokes around a stacked "Made for
 * sharing" text mark. On desktop the mark tilts towards the pointer and particles facing the
 * pointer retract while hovering.
 */
export function MadeForFriendsScene() {
  const rootRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const text = textRef.current;
    const hoverArea = hoverRef.current;
    if (!root || !text || !hoverArea) return;

    let raf = 0;
    let cleanup = () => {};

    const build = () => {
      cleanup();
      const rect = root.getBoundingClientRect();
      const size = rect.width;
      if (!size) return;
      const center = { x: size / 2, y: size / 2 };
      const innerScale = window.innerWidth < 1280 ? 0.9 : 0.55;
      const lengthFor = (n: number) =>
        lerp(14, 36, Math.sin(mapRange(0, 2, 0, Math.PI, n * 1.1)));

      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
      svg.setAttribute("width", String(rect.width));
      svg.setAttribute("height", String(rect.height));
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      svg.style.overflow = "visible";
      svg.setAttribute("aria-hidden", "true");

      type Particle = {
        el: SVGPathElement;
        ox: number;
        oy: number;
        delay: number;
        base: number;
        clampV: number;
      };
      const particles: Particle[] = [];

      for (let n = 0; n < 3; n++) {
        const groupRot = mapRange(0, 2, 0, 100, n);
        const radius = (size / 2) * mapRange(0, 2, innerScale, 1, n);
        const len = lengthFor(n);
        const g = document.createElementNS(SVG_NS, "g");
        g.style.transformOrigin = "50% 50%";
        g.style.transformBox = "view-box";
        g.style.transform = `rotate(${groupRot}deg)`;
        for (let i = 0; i < 10; i++) {
          const deg = 36 * i;
          const rad = (deg * Math.PI) / 180;
          const r0 = radius - 2 * len;
          const p0 = {
            x: r0 * Math.cos(rad) + size / 2,
            y: r0 * Math.sin(rad) + size / 2,
          };
          const p1 = {
            x: radius * Math.cos(rad) + size / 2,
            y: radius * Math.sin(rad) + size / 2,
          };
          const dist = Math.hypot(center.x - p0.x, center.y - p0.y);
          const ox = dist * Math.cos(rad) * 0.5;
          const oy = dist * Math.sin(rad) * 0.5;
          const path = document.createElementNS(SVG_NS, "path");
          path.setAttribute("d", `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`);
          path.setAttribute("stroke-linecap", "round");
          path.setAttribute("stroke-linejoin", "miter");
          path.setAttribute("stroke-miterlimit", "4");
          path.setAttribute("stroke", "rgb(184,111,75)");
          path.setAttribute(
            "stroke-width",
            window.innerWidth < 768 ? "2" : "3",
          );
          g.append(path);
          particles.push({
            el: path,
            ox: -ox,
            oy: -oy,
            delay: 1.5 * Math.random(),
            base: deg + groupRot,
            clampV: 1,
          });
        }
        svg.append(g);
      }
      root.append(svg);

      let hovering = false;
      let pointerAngle = 0;
      let pointer = { x: -1e4, y: -1e4 };
      let box = root.getBoundingClientRect();
      let rotX = 0;
      let rotY = 0;
      const start = performance.now();
      let last = start;

      const onMove = (e: PointerEvent) => {
        pointer = { x: e.clientX, y: e.clientY };
        hovering = e.composedPath().includes(hoverArea);
      };
      const onScroll = () => {
        box = root.getBoundingClientRect();
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      const zAnim = { stop: () => {} };
      const onEnter = () => {
        zAnim.stop();
        zAnim.stop = animate(Number(text.dataset.z ?? 0), 36, {
          duration: 1.125,
          ease: elasticOut(5, 0.6),
          onUpdate: (v) => {
            text.dataset.z = String(v);
          },
        }).stop;
      };
      const onLeave = () => {
        zAnim.stop();
        zAnim.stop = animate(Number(text.dataset.z ?? 0), 0, {
          duration: 1.2,
          ease: backOut(1.5),
          onUpdate: (v) => {
            text.dataset.z = String(v);
          },
        }).stop;
      };
      hoverArea.addEventListener("mouseenter", onEnter);
      hoverArea.addEventListener("mouseleave", onLeave);

      const tick = (now: number) => {
        const dr = (now - last) / (1000 / 60);
        last = now;
        const t = (now - start) / 1000;
        const cx = box.left + box.width / 2;
        const cy = box.top + box.height / 2;
        pointerAngle = Math.atan2(pointer.y - cy, pointer.x - cx);

        for (const p of particles) {
          const facing = normalize(
            0,
            Math.PI,
            angleDiff((p.base * Math.PI) / 180, pointerAngle),
          );
          const s = normalize(0, 1.5, wrap(0, 1.5, t + p.delay));
          p.clampV = lerp(p.clampV, hovering && facing < 0.3 ? 0 : 1, 0.2 * dr);
          const wave = Math.sin(Math.PI * s);
          const k = backOutDefault(s);
          const x = lerp(p.ox, 0, k);
          const y = lerp(p.oy, 0, k);
          p.el.style.transform = `translate(${x}px, ${y}px)`;
          p.el.style.opacity = String(clamp(0, p.clampV, easeOutCubic(wave)));
        }

        const nx = normalize(0, box.width, pointer.x - box.left);
        const ny = normalize(0, box.height, pointer.y - box.top);
        const targetY = hovering ? lerp(-18, 18, nx) : 0;
        const targetX = hovering ? lerp(18, -18, ny) : 0;
        rotX = lerp(rotX, targetX, 0.2 * dr);
        rotY = lerp(rotY, targetY, 0.2 * dr);
        root.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        text.style.transform = `translate(-50%, -50%) translateZ(${text.dataset.z ?? 0}px)`;
        raf = requestAnimationFrame(tick);
      };

      const io = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(raf);
        if (entry.isIntersecting) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      });
      io.observe(root);

      cleanup = () => {
        io.disconnect();
        cancelAnimationFrame(raf);
        zAnim.stop();
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("scroll", onScroll);
        hoverArea.removeEventListener("mouseenter", onEnter);
        hoverArea.removeEventListener("mouseleave", onLeave);
        svg.remove();
      };
    };

    build();
    let lastW = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      build();
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cleanup();
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={rootRef}
        className="pointer-events-none relative aspect-square w-full"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          ref={textRef}
          className="pointer-events-none absolute top-1/2 left-1/2 flex h-3/4 w-3/4 items-center justify-center"
          style={{ transform: "translate(-50%, -50%)" }}
        >
          <p className="flex -rotate-[8deg] flex-col items-center font-display leading-[0.82] text-olive uppercase select-none">
            <span
              className="text-[clamp(2.4rem,7vw,6.5rem)]"
              style={{
                color: "transparent",
                WebkitTextStroke: "1.5px #65734b",
              }}
            >
              Made
            </span>
            <span className="font-heading text-[clamp(1rem,2.2vw,1.9rem)] tracking-[0.4em] text-terracotta">
              — for —
            </span>
            <span className="text-[clamp(2.6rem,8vw,7.4rem)]">Sharing</span>
          </p>
        </div>
      </div>
      <div
        ref={hoverRef}
        className="absolute top-[-25%] left-[-25%] hidden h-[150%] w-[150%] rounded-full xl:block"
      />
    </div>
  );
}
