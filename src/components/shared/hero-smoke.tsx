"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  maxAlpha: number;
  age: number;
  life: number;
  angle: number;
  spin: number;
  phase: number;
  warm: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  age: number;
  life: number;
  phase: number;
}

function makeSmokeSprite(warm: boolean): HTMLCanvasElement {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (warm) {
    g.addColorStop(0, "rgba(218, 186, 128, 0.34)");
    g.addColorStop(0.35, "rgba(196, 168, 122, 0.16)");
    g.addColorStop(0.7, "rgba(150, 134, 112, 0.05)");
    g.addColorStop(1, "rgba(150, 134, 112, 0)");
  } else {
    g.addColorStop(0, "rgba(232, 224, 212, 0.3)");
    g.addColorStop(0.38, "rgba(198, 194, 188, 0.14)");
    g.addColorStop(0.72, "rgba(148, 152, 160, 0.04)");
    g.addColorStop(1, "rgba(148, 152, 160, 0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Subtle off-center lobe for organic cloud silhouette
  const g2 = ctx.createRadialGradient(
    half * 0.78,
    half * 0.88,
    0,
    half * 0.78,
    half * 0.88,
    half * 0.65,
  );
  g2.addColorStop(
    0,
    warm ? "rgba(235, 211, 159, 0.16)" : "rgba(242, 236, 226, 0.14)",
  );
  g2.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, size, size);

  return c;
}

/**
 * Volumetric shisha smoke plumes and drifting charcoal embers for the hero.
 * Pauses off-screen and falls back to a static atmospheric veil when
 * `prefers-reduced-motion` is enabled.
 */
export function HeroSmoke({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coolSprite = makeSmokeSprite(false);
    const warmSprite = makeSmokeSprite(true);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let visible = true;
    let pointerX = 0.5;
    let smoothPointerX = 0.5;
    let lastTime = performance.now();

    const puffs: SmokePuff[] = [];
    const embers: Ember[] = [];

    const spawnPuff = (randomProgress = false): SmokePuff => {
      // Three organic emitter zones along the bottom (left, center-shisha, right)
      const lane = Math.random();
      let originX: number;
      if (lane < 0.34) {
        originX = width * (0.14 + Math.random() * 0.22);
      } else if (lane < 0.72) {
        originX = width * (0.36 + Math.random() * 0.28);
      } else {
        originX = width * (0.64 + Math.random() * 0.22);
      }

      const life = 7.5 + Math.random() * 6.5;
      const age = randomProgress ? Math.random() * life : 0;
      const mobile = width < 768;
      const baseRadius = mobile
        ? Math.max(width * 0.32, 125) * (0.85 + Math.random() * 0.45)
        : Math.min(width, height) * (0.14 + Math.random() * 0.11);
      const maxRadius =
        baseRadius *
        (mobile ? 1.85 + Math.random() * 0.75 : 2.2 + Math.random() * 1.1);
      const vy =
        -(Math.min(height, 950) / life) * (0.75 + Math.random() * 0.35);
      const y = randomProgress
        ? Math.random() * (height + baseRadius)
        : height + baseRadius * 0.35;

      return {
        x: originX + (Math.random() - 0.5) * 40,
        y,
        vx: (Math.random() - 0.5) * 18,
        vy,
        radius: baseRadius + (maxRadius - baseRadius) * (age / life),
        maxRadius,
        alpha: 0,
        maxAlpha: mobile
          ? 0.46 + Math.random() * 0.24
          : 0.3 + Math.random() * 0.24,
        age,
        life,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.42,
      };
    };

    const spawnEmber = (randomProgress = false): Ember => {
      const life = 4.5 + Math.random() * 5;
      const age = randomProgress ? Math.random() * life : 0;
      const vy = -(32 + Math.random() * 48);
      return {
        x: width * (0.12 + Math.random() * 0.76),
        y: height + 10 + vy * age,
        vx: (Math.random() - 0.5) * 14,
        vy,
        size: 1.1 + Math.random() * 2.1,
        alpha: 0.4 + Math.random() * 0.5,
        age,
        life,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const heightFactor = Math.max(1, Math.min(2.2, height / 680));
      const puffCount = Math.round((width < 768 ? 28 : 36) * heightFactor);
      const emberCount = Math.round((width < 768 ? 18 : 26) * heightFactor);
      puffs.length = 0;
      embers.length = 0;
      for (let i = 0; i < puffCount; i++) puffs.push(spawnPuff(true));
      for (let i = 0; i < emberCount; i++) embers.push(spawnEmber(true));
    };

    const drawFrame = (dt: number, nowSec: number) => {
      ctx.clearRect(0, 0, width, height);

      smoothPointerX += (pointerX - smoothPointerX) * Math.min(1, dt * 2.5);
      const pointerWind = (smoothPointerX - 0.5) * 28;

      // 1. Volumetric curling shisha smoke plumes
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.age += dt;
        if (p.age >= p.life) {
          puffs[i] = spawnPuff(false);
          continue;
        }

        const progress = p.age / p.life;
        const swirl = Math.sin(nowSec * 0.55 + p.phase + progress * 3.8) * 26;
        p.x += (p.vx + swirl + pointerWind * (0.4 + progress)) * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;

        // Smooth bell-curve fade in & silky dissipation
        const fadeIn = Math.min(1, progress / 0.22);
        const fadeOut = (1 - progress) ** 1.35;
        p.alpha = p.maxAlpha * fadeIn * fadeOut;

        const r = p.maxRadius * (0.42 + 0.58 * progress ** 0.72);

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        // Slightly stretched horizontally as smoke drifts upward
        const stretchX = 1 + progress * 0.35;
        ctx.scale(stretchX, 1);
        ctx.drawImage(p.warm ? warmSprite : coolSprite, -r, -r, r * 2, r * 2);
        ctx.restore();
      }

      // 2. Drifting glowing charcoal embers
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.age += dt;
        if (e.age >= e.life || e.y < -20) {
          embers[i] = spawnEmber(false);
          continue;
        }
        const progress = e.age / e.life;
        const sway = Math.sin(nowSec * 1.4 + e.phase) * 14;
        e.x += (e.vx + sway + pointerWind * 0.35) * dt;
        e.y += e.vy * dt;

        const flicker = 0.65 + 0.35 * Math.sin(nowSec * 6.5 + e.phase);
        const env = Math.min(1, progress / 0.15) * (1 - progress) ** 1.5;
        const alpha = e.alpha * env * flicker;

        const glowR = e.size * 5.2;
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, glowR);
        g.addColorStop(0, `rgba(255, 224, 158, ${alpha})`);
        g.addColorStop(0.35, `rgba(218, 152, 82, ${alpha * 0.55})`);
        g.addColorStop(1, "rgba(218, 152, 82, 0)");

        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(e.x, e.y, glowR, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      drawFrame(dt, now / 1000);
      if (visible && !reducedMotion.matches && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reducedMotion.matches) {
        drawFrame(0, 0);
        return;
      }
      if (visible && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (width > 0) pointerX = e.clientX / window.innerWidth;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        start();
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(canvas);

    resize();
    start();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full",
        className,
      )}
    />
  );
}
