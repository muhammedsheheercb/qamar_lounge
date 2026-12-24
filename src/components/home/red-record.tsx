"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { CinemaTitle } from "@/components/motion/cinema-title";
import { TextClipReveal } from "@/components/motion/text-clip-reveal";
import { BRAND } from "@/lib/brand";
import { power1In, power1Out } from "@/lib/ease";
import { findItem, formatPrice, type MenuItem } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";
import { createScrub } from "@/lib/scrub";

const pick = (slugs: string[]) =>
  slugs.map(findItem).filter((i): i is MenuItem => Boolean(i));

/** Portrait looping clip with the menu items it leads to laid over it. */
function VideoCard({
  eyebrow,
  title,
  items,
  href,
  video,
  className,
}: {
  eyebrow: string;
  title: string;
  items: MenuItem[];
  href: string;
  /** Base path in /public/videos: `<video>.webm`, `.mp4` and `-poster.jpg`. */
  video: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !still.matches && !document.hidden) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        sync();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(v);
    still.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      still.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return (
    <a
      href={href}
      className={`group relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-2xl bg-olive-deep text-paper shadow-[0_24px_48px_-28px_rgb(63_52_32_/_0.55)] ring-1 ring-gold/30 transition-shadow hover:ring-gold ${className ?? ""}`}
    >
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105"
        poster={`${video}-poster.jpg`}
        muted
        loop
        playsInline
        preload="none"
        tabIndex={-1}
        aria-hidden="true"
      >
        <source src={`${video}.webm`} type="video/webm" />
        <source src={`${video}.mp4`} type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(41_40_32/0.88)_0%,rgb(41_40_32/0.55)_38%,transparent_65%)]" />
      <div className="relative p-5 xl:p-6">
        <p className="h6 text-gold-light">{eyebrow}</p>
        <p className="h3 mt-2">{title}</p>
        <ul className="mt-4 flex flex-col gap-2.5">
          {items.map((i) => (
            <li
              key={i.slug}
              className="flex items-baseline justify-between gap-3 border-b border-paper/20 pb-2 text-sm"
            >
              <span>{i.name}</span>
              <span className="text-gold-light">
                {formatPrice(i.prices[0].pence)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </a>
  );
}

/**
 * Mocktails block. The 100vh scroll-container is pinned for +250% (sticky
 * inside a 350vh wrapper); the gold-edged circle mask grows, the crest spins
 * and the two video cards travel vertically — all scrub: 2.
 */
export function RedRecord() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const recordRef = useRef<HTMLImageElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const p1Ref = useRef<HTMLDivElement>(null);
  const shisha = pick(["al-fakher", "premier-frozen", "savacco"]);
  const pours = pick([
    "the-colada",
    "mojito",
    "fresh-lemon-mint",
    "dubai-milkshake",
  ]);
  const p2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const mask = maskRef.current;
    const record = recordRef.current;
    const imgWrap = imgWrapRef.current;
    const p1 = p1Ref.current;
    const p2 = p2Ref.current;
    if (!wrap || !mask || !record || !imgWrap || !p1 || !p2) return;

    let top = 0;
    let vh = 0;
    let vw = 0;
    let base = 0;
    let target = 0;
    let wide = false;
    const range = (start: number, len: number, y: number) =>
      Math.min(1, Math.max(0, (y - start) / len));

    const maskScrub = createScrub(2, (p) => {
      const e = power1Out(p);
      const size = base + (target - base) * e;
      mask.style.width = `${size}px`;
      mask.style.height = `${size}px`;
      if (!wide) p2.style.translate = `0 ${-vh * e}px`;
    });
    const recordScrub = createScrub(2, (p) => {
      record.style.rotate = `${360 * power1Out(p)}deg`;
    });
    const videoScrub = createScrub(2, (p) => {
      const e = power1In(p);
      p1.style.translate = `0 ${0.25 * vh + (-vh - 0.25 * vh) * e}px`;
      if (wide) p2.style.translate = `0 ${-0.25 * vh + (vh + 0.25 * vh) * e}px`;
    });

    const update = () => {
      const y = window.scrollY;
      maskScrub.set(range(top, 2.5 * vh, y));
      recordScrub.set(range(top - vh, 3.5 * vh, y));
      videoScrub.set(range(top - 0.2 * vh - vh, 2.5 * vh, y));
    };

    const measure = () => {
      vh = window.innerHeight;
      vw = window.innerWidth;
      wide = vw >= 768;
      top = wrap.getBoundingClientRect().top + window.scrollY;
      base = imgWrap.getBoundingClientRect().width;
      target = vh > vw ? (vw < 500 ? 1.7 * vh : 1.4 * vh) : 1.4 * vw;
      p2.style.translate = "";
      update();
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update);
      maskScrub.stop();
      recordScrub.stop();
      videoScrub.stop();
    };
  }, []);

  return (
    <section className="block-red-record apply-pt overflow-clip">
      {/* overflow-clip (not hidden) keeps the sticky pin working */}
      <div className="container relative z-10 grid">
        <div className="col-span-12 lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3">
          <TextClipReveal
            as="h2"
            className="display-3 text-center text-olive"
            text="No alcohol. All flavour."
          />
          <div className="grid">
            <div className="col-span-12 md:col-span-10 md:col-start-2 xl:col-span-8 xl:col-start-3">
              <div className="h5 mt-4 text-center text-olive md:mt-8 xl:mt-12">
                <p className="text-ink-soft">
                  Mocktails, fresh juices, shakes and smoothies — from a classic
                  Mojito to the Dubai Milkshake, poured to pair with every plate
                  and every pull.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref={wrapRef} className="relative h-[350vh]">
        <div className="scroll-container sticky top-0 h-screen">
          <div className="h-screen">
            <div className="relative">
              <div className="absolute top-1/2 max-w-full -translate-y-1/2">
                <CinemaTitle
                  primary="Mocktails"
                  secondary="Zero proof"
                  sizeClassName="text-9xl!"
                />
              </div>
              <div className="container grid h-screen items-center">
                <div className="relative col-span-12 md:col-span-6 md:col-start-4 md:py-12 lg:col-span-12 lg:col-start-1">
                  <div className="grid items-center">
                    <div className="order-2 col-span-12 lg:col-span-6">
                      <div
                        ref={imgWrapRef}
                        className="img-wrap relative m-auto table h-auto w-full lg:w-3/4"
                      >
                        <div
                          ref={maskRef}
                          className="circle-mask absolute top-1/2 left-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/30 bg-[radial-gradient(circle,#5a6744_0%,#3f4a32_55%,#323b27_100%)]"
                        />
                        <Image
                          ref={recordRef}
                          src={BRAND.crest.src}
                          alt="Qamar Lounge crest"
                          className="red-record relative h-auto w-full p-[6%]"
                          width={BRAND.crest.width}
                          height={BRAND.crest.height}
                          sizes="(min-width: 1024px) 38vw, 90vw"
                        />
                      </div>
                    </div>
                    <div className="relative order-1 col-span-8 col-start-3 hidden lg:col-span-3 lg:col-start-auto lg:block">
                      <div className="video-wrap w-full">
                        <div ref={p1Ref}>
                          <VideoCard
                            eyebrow="Shisha lounge"
                            title="Flavours on the coals"
                            items={shisha}
                            href={`${ROUTES.menu}#shisha-lounge`}
                            video="/videos/shisha-smoke"
                            className="player-1"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="relative order-3 col-span-8 col-start-3 lg:col-span-3 lg:col-start-auto">
                      <div className="video-wrap absolute top-0 left-1/2 w-full -translate-x-1/2 -translate-y-[41vw] md:-translate-y-[20vw] lg:relative lg:left-0 lg:translate-x-0 lg:translate-y-0">
                        <div ref={p2Ref}>
                          <VideoCard
                            eyebrow="Pair it with"
                            title="From the bar"
                            items={pours}
                            href={`${ROUTES.menu}#mocktails`}
                            video="/videos/shisha-citrus"
                            className="player-2"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
