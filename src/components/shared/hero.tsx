import Image from "next/image";
import { CinemaTitle } from "@/components/motion/cinema-title";
import { cn } from "@/lib/utils";

interface HeroProps {
  primary: string;
  secondary: string;
  title: string;
  image: { src: string; width: number; height: number; alt?: string };
  imageClassName?: string;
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
}: HeroProps) {
  return (
    <section className="block-hero if-first-no-space relative overflow-hidden">
      <div className="absolute inset-0 flex items-center justify-center">
        <CinemaTitle
          className="-rotate-[32deg] md:-rotate-[8deg]"
          primary={primary}
          secondary={secondary}
          sizeClassName="text-9xl! md:text-10xl!"
        />
      </div>
      <div className="hero-grid relative grid min-h-screen items-center py-24">
        <div className="col-span-12 md:col-span-8 md:col-start-3 lg:col-span-10 lg:col-start-2 xl:col-span-8 xl:col-start-3">
          <h1 className="sr-only">{title}</h1>
          <picture className="img-wrapper relative block overflow-hidden rounded-full pb-[60%] transition-[scale] delay-1000 duration-750 after:absolute after:top-0 after:left-0 after:h-full after:w-full after:bg-cream after:transition-opacity after:delay-1000 after:duration-750">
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
          </picture>
        </div>
      </div>
    </section>
  );
}
