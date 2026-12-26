import { Link } from "next-view-transitions";
import { HeroVideo } from "@/components/shared/hero-video";
import { ROUTES } from "@/lib/routes";

interface HeroProps {
  title: string;
}

function MaskBorders() {
  return (
    <>
      <svg
        viewBox="0 0 794 595"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mask-borders absolute top-1/2 left-1/2 w-[63vw] -translate-x-1/2 -translate-y-1/2 overflow-visible portrait:hidden"
      >
        <path
          opacity="0.8"
          d="M92.5 297.5C92.5 176.55 190.55 78.5 311.5 78.5H482.5C603.45 78.5 701.5 176.55 701.5 297.5C701.5 418.45 603.45 516.5 482.5 516.5H311.5C190.55 516.5 92.5 418.45 92.5 297.5Z"
          stroke="#C5A46D"
          strokeWidth="2"
        />
        <path
          opacity="0.6"
          d="M48.5 297.5C48.5 154.458 164.458 38.5 307.5 38.5H486.5C629.542 38.5 745.5 154.458 745.5 297.5C745.5 440.542 629.542 556.5 486.5 556.5H307.5C164.458 556.5 48.5 440.542 48.5 297.5Z"
          stroke="#C5A46D"
          strokeWidth="2"
        />
        <path
          opacity="0.1"
          d="M1.5 297.5C1.5 134.024 134.024 1.5 297.5 1.5H496.5C659.976 1.5 792.5 134.024 792.5 297.5C792.5 460.976 659.976 593.5 496.5 593.5H297.5C134.024 593.5 1.5 460.976 1.5 297.5Z"
          stroke="#C5A46D"
          strokeWidth="2"
        />
      </svg>
      <svg
        viewBox="0 0 570 801"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="mask-borders absolute top-1/2 left-1/2 w-[92vw] -translate-x-1/2 -translate-y-1/2 overflow-visible md:w-[60vw] landscape:hidden"
      >
        <rect
          opacity="0.8"
          x="51.5"
          y="51.5"
          width="467"
          height="698"
          rx="233.5"
          stroke="#C5A46D"
          strokeWidth="1.5"
        />
        <rect
          opacity="0.6"
          x="26.5"
          y="26.5"
          width="517"
          height="748"
          rx="258.5"
          stroke="#C5A46D"
          strokeWidth="1.5"
        />
        <rect
          opacity="0.1"
          x="1.5"
          y="1.5"
          width="567"
          height="798"
          rx="283.5"
          stroke="#C5A46D"
          strokeWidth="1.5"
        />
      </svg>
    </>
  );
}

/** Charcoal curtain with a pill-shaped hole that scales open (homepage intro). */
export function HeroLoader() {
  return (
    <div className="hero-dom-loader pointer-events-none fixed top-0 left-0 z-40 w-full overflow-hidden">
      <div className="mask will-change-transform">
        <div className="bg-cream">
          <div className="grid min-h-screen items-center py-24">
            <div className="spacer col-span-12 pb-[60%] md:col-span-8 md:col-start-3 lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3" />
          </div>
        </div>
      </div>
      <MaskBorders />
    </div>
  );
}

/**
 * Full-bleed luxury video hero for Qamar Lounge.
 */
export function Hero({ title }: HeroProps) {
  return (
    <section className="block-hero if-first-no-space relative h-[100svh] min-h-[36rem] w-full overflow-hidden bg-[#0a0b0d]">
      {/* Full-viewport looping slow-motion shisha smoke video */}
      <HeroVideo
        src="/videos/shisha-smoke"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Subtle cinematic dark vignettes for navbar & title legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(10_12_15_/_0.18)_0%,rgb(10_12_15_/_0.62)_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0e1013]/75 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-paper via-paper/55 to-transparent"
      />

      {/* Minimal centered title & CTA (fades in after the intro crest glides up) */}
      <div className="hero-grid container relative z-[2] flex h-full flex-col items-center justify-center pt-8 pb-16 text-center">
        <div className="hero-reveal flex flex-col items-center">
          <h1 className="font-display text-[clamp(3.2rem,12vw,7.5rem)] leading-[0.86] tracking-[0.04em] text-ink uppercase drop-shadow-[0_12px_36px_rgba(0,0,0,0.85)]">
            Qamar <span className="text-gold-foil">Lounge</span>
          </h1>
          <div className="mt-6">
            <Link
              href={ROUTES.menu}
              className="btn btn-primary btn-icon text-base sm:text-lg"
            >
              Explore Menu
            </Link>
          </div>
        </div>
      </div>

      <span className="sr-only">{title}</span>
    </section>
  );
}
