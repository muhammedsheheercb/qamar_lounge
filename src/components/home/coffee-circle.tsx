"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { useEffect, useRef } from "react";
import { PHOTOS } from "@/lib/brand";
import { power1Out } from "@/lib/ease";
import { ROUTES } from "@/lib/routes";
import { createScrub, enterLeaveProgress } from "@/lib/scrub";

const RING_TEXT =
  "Coffee ✦ Karak tea ✦ Desserts ✦ Fresh juices ✦ Milkshakes ✦ Moroccan tea ✦ ";

const LINKS = [
  { label: "Coffees", href: `${ROUTES.menu}#coffees` },
  { label: "Teas", href: `${ROUTES.menu}#teas` },
  { label: "Desserts", href: `${ROUTES.menu}#desserts` },
] as const;

/** Coffee, tea & desserts: rotating ring text around a round photo (65° → -115°, scrub 2). */
export function CoffeeCircle() {
  const ref = useRef<HTMLDivElement>(null);
  const spinRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    const spin = spinRef.current;
    if (!el || !spin) return;
    const scrub = createScrub(
      2,
      (p) => {
        spin.style.rotate = `${65 - 180 * power1Out(p)}deg`;
      },
      enterLeaveProgress(el),
    );
    const onScroll = () => scrub.set(enterLeaveProgress(el));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      scrub.stop();
    };
  }, []);

  return (
    <section className="overflow-hidden">
      <div className="apply-py pattern-star bg-cream text-ink">
        <div className="container">
          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-8 lg:col-start-3">
              <div ref={ref} className="pointer-events-none">
                <div className="images relative p-[11.5%]">
                  <div className="hairline relative aspect-square w-full overflow-hidden rounded-full">
                    <Image
                      src={PHOTOS.arabicCoffee.src}
                      alt={PHOTOS.arabicCoffee.alt}
                      fill
                      sizes="(min-width: 1024px) 50vw, 80vw"
                      className="object-cover"
                    />
                  </div>
                  <svg
                    ref={spinRef}
                    viewBox="0 0 1000 1000"
                    className="circle-text-spin absolute top-0 left-0 aspect-square w-full"
                    style={{ rotate: "65deg" }}
                    aria-hidden="true"
                  >
                    <defs>
                      <path
                        id="coffee-ring"
                        d="M500,500 m-440,0 a440,440 0 1,1 880,0 a440,440 0 1,1 -880,0"
                      />
                    </defs>
                    <circle
                      cx="500"
                      cy="500"
                      r="485"
                      fill="none"
                      stroke="#c5a46d"
                      strokeOpacity="0.6"
                    />
                    <text
                      className="font-heading uppercase"
                      fill="#65734b"
                      fontSize="64"
                      letterSpacing="6"
                    >
                      <textPath href="#coffee-ring" textLength="2740">
                        {RING_TEXT}
                      </textPath>
                    </text>
                  </svg>
                </div>
              </div>
              <h2 className="sr-only">Coffee, tea and desserts</h2>
              <div className="mt-8 flex flex-wrap justify-center gap-2 md:mt-12">
                {LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="btn btn-outline-light w-[28vw] px-2! text-center sm:w-32"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex justify-center md:mt-6">
                <p className="text-center font-heading text-lg text-ink-soft uppercase">
                  Karak, Moroccan mint or a flat-out Dubai chocolate cake —
                  something sweet for every table
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
