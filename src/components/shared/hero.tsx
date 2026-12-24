import Image from "next/image";
import { CinemaTitle } from "@/components/motion/cinema-title";
import { HeroShisha3D } from "@/components/shared/hero-shisha-3d";
import { HeroSmoke } from "@/components/shared/hero-smoke";
import { cn } from "@/lib/utils";

interface HeroProps {
  primary: string;
  secondary: string;
  title: string;
  image?: { src: string; width: number; height: number; alt?: string };
  imageClassName?: string;
  /** Render the full-stage interactive 3D luxury shisha centerpiece instead of a flat image. */
  shisha3D?: boolean;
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

export function Hero({
  primary,
  secondary,
  title,
  image,
  imageClassName,
  shisha3D = false,
}: HeroProps) {
  return (
    <section className="block-hero if-first-no-space relative overflow-hidden">
      {/* Ambient warm lounge glow behind the marquee and hero pill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_54%,rgb(200_166_106_/_0.18),transparent_70%),radial-gradient(ellipse_80%_40%_at_50%_100%,rgb(212_137_92_/_0.12),transparent_72%)]"
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <CinemaTitle
          className="-rotate-[32deg] md:-rotate-[8deg]"
          primary={primary}
          secondary={secondary}
          sizeClassName="text-9xl! md:text-10xl!"
        />
      </div>
      {/* Volumetric rising shisha smoke & glowing embers */}
      <HeroSmoke className="z-[1] opacity-95" />
      <div className="hero-grid relative z-[2] grid min-h-screen items-center">
        <h1 className="sr-only">{title}</h1>
        {shisha3D ? (
          <div className="col-span-12 flex h-[min(100svh,58rem)] min-h-[38rem] w-full items-center justify-center pt-16 pb-8">
            <HeroShisha3D />
          </div>
        ) : (
          image && (
            <div className="col-span-12 py-24 md:col-span-8 md:col-start-3 lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3">
              <picture className="img-wrapper relative block overflow-hidden rounded-full pb-[60%] shadow-[0_32px_90px_-24px_rgb(0_0_0_/_0.92),0_0_96px_-22px_rgb(200_166_106_/_0.34)] ring-1 ring-gold/40 transition-[scale] delay-1000 duration-750 after:pointer-events-none after:absolute after:top-0 after:left-0 after:z-[4] after:h-full after:w-full after:bg-cream after:transition-opacity after:delay-1000 after:duration-750">
                <Image
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt={image.alt ?? ""}
                  priority
                  sizes="(min-width: 1280px) 66vw, (min-width: 768px) 84vw, 100vw"
                  className={cn(
                    "absolute h-full! w-full rounded-full object-cover",
                    imageClassName,
                  )}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[1] rounded-full bg-[radial-gradient(ellipse_at_center,transparent_48%,rgb(14_16_19_/_0.58)_100%)]"
                />
              </picture>
            </div>
          )
        )}
      </div>
      {/* Soft bottom slate blend so smoke dissolves cleanly into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-32 bg-gradient-to-t from-paper via-paper/55 to-transparent"
      />
    </section>
  );
}
