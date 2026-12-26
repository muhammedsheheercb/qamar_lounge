"use client";

import Image from "next/image";
import { Link } from "next-view-transitions";
import { useEffect, useRef } from "react";
import { PHOTOS } from "@/lib/brand";
import { power1Out } from "@/lib/ease";
import { ROUTES } from "@/lib/routes";
import { createScrub, enterLeaveProgress } from "@/lib/scrub";

const RING_TEXT = "Shisha, mocktails & mezze. Yalla!";

const LINKS = [
  { label: "Mocktails", href: `${ROUTES.menu}#mocktails` },
  { label: "Shisha", href: `${ROUTES.menu}#shisha-lounge` },
  { label: "Starters", href: `${ROUTES.menu}#cold-starters` },
] as const;

/**
 * Picks up where the mocktail circle leaves off: the same deep olive, a round
 * photo and a ring of big type that turns as you scroll (65° → -115°, scrub 2).
 */
export function CoffeeCircle() {
  const ref = useRef<HTMLDivElement>(null);
  const spinRef = useRef<SVGSVGElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const spin = spinRef.current;
    const photo = photoRef.current;
    if (!el || !spin || !photo) return;
    const scrub = createScrub(
      2,
      (p) => {
        spin.style.rotate = `${65 - 180 * power1Out(p)}deg`;
        photo.style.rotate = `${-12 + 24 * p}deg`;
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
    <section className="block-coffee scheme-olive relative z-10 -mt-[22vh] overflow-hidden bg-paper text-ink sm:-mt-[16vh] md:-mt-[10vh]">
      <div className="container pt-2 pb-4 md:pt-8 md:pb-16">
        <div className="grid grid-cols-12">
          <div className="col-span-12 sm:col-span-10 sm:col-start-2 lg:col-span-6 lg:col-start-4">
            <div ref={ref} className="pointer-events-none">
              <div className="relative p-[14%]">
                <div
                  ref={photoRef}
                  className="relative aspect-square w-full overflow-hidden rounded-full"
                >
                  <Image
                    src={PHOTOS.shishaBowl.src}
                    alt={PHOTOS.shishaBowl.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 80vw"
                    className="scale-110 object-cover object-[50%_58%]"
                  />
                </div>
                <svg
                  ref={spinRef}
                  viewBox="0 0 1000 1000"
                  className="absolute top-0 left-0 aspect-square w-full overflow-visible"
                  style={{ rotate: "65deg" }}
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="coffee-ring"
                      d="M500,500 m-428,0 a428,428 0 1,1 856,0 a428,428 0 1,1 -856,0"
                    />
                  </defs>
                  <text
                    className="font-display uppercase"
                    fill="#faf7f0"
                    fontSize="124"
                  >
                    <textPath
                      href="#coffee-ring"
                      textLength="2050"
                      lengthAdjust="spacing"
                    >
                      {RING_TEXT}
                    </textPath>
                  </text>
                </svg>
              </div>
            </div>
            <h2 className="sr-only">Shisha, mocktails and mezze</h2>
            <p className="mt-6 text-center font-heading text-base text-ink-soft uppercase md:mt-10 md:text-lg">
              Signature shisha blends, fresh zero-proof mocktails and warm
              Lebanese mezze — made for slow evenings at Qamar
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="btn btn-outline-light w-[26vw] px-2! text-center sm:w-32"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
