import Image from "next/image";
import { Fragment } from "react";
import { PHOTOS } from "@/lib/brand";
import { ADDRESS_LINE, MAPS } from "@/lib/routes";

const SLIDES = [
  PHOTOS.loungeInterior,
  PHOTOS.coffeeSet,
  PHOTOS.shawarmaCarving,
  PHOTOS.adanaKebab,
] as const;

const WORDS = [
  "Colindale",
  "London",
  "NW9 5WU",
  "Food",
  "Drinks",
  "Shisha",
  "Coffee",
  "Tea",
  "Desserts",
];

function WordRow({ hidden }: { hidden?: boolean }) {
  return (
    <div
      className="flex animate-cinema-title-left items-center gap-x-2 pr-4"
      aria-hidden={hidden || undefined}
    >
      {[0, 1, 2].flatMap((r) =>
        WORDS.map((w) => (
          <Fragment key={`${r}-${w}`}>
            <div className="h5 whitespace-nowrap text-ink-soft uppercase">
              {w}
            </div>
            <span className="mb-1 h-1.5 w-1.5 rotate-45 bg-olive" />
          </Fragment>
        )),
      )}
    </div>
  );
}

/**
 * Full-bleed band with a continuous, linear photo track (16s per slide) and a
 * marquee row of place and menu words.
 */
export function LoungeBand() {
  const slides = [...SLIDES, SLIDES[0]];
  return (
    <section className="block-location-slider hairline mx-2 overflow-hidden rounded-xl">
      <div className="scheme-olive relative bg-cream">
        <div className="absolute top-0 left-0 h-full w-full overflow-hidden">
          <div
            className="location-track flex h-full"
            style={{
              width: `${slides.length * 100}%`,
              animation: `location-slide ${SLIDES.length * 16}s linear infinite`,
              ["--slide-end" as string]: `${(-100 * SLIDES.length) / slides.length}%`,
            }}
          >
            {slides.map((photo, i) => (
              <div
                key={i === SLIDES.length ? `${photo.src}-clone` : photo.src}
                className="h-full"
                style={{ width: `${100 / slides.length}%` }}
                aria-hidden={i === SLIDES.length || undefined}
              >
                <div className="img-wrapper darkness darkness-lg relative h-full w-full">
                  <Image
                    src={photo.src}
                    alt=""
                    fill
                    sizes="100vw"
                    quality={70}
                    className="object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 flex h-full flex-col text-ink">
          <div className="city-slider absolute top-0 left-0 flex overflow-hidden py-6">
            <WordRow />
            <WordRow hidden />
          </div>
          <div className="container">
            <div className="grid grid-cols-12 lg:min-h-screen lg:items-center">
              <div className="col-span-12 mt-48 mb-8 lg:my-20 xl:col-span-8 xl:col-start-3">
                <h2 className="h2 text-center">
                  Find us at 2 Charcot Road, Colindale. One address, three
                  moods: Lebanese food, fresh drinks and an unhurried shisha
                  lounge.
                </h2>
                <p className="mt-4 text-center text-ink-soft">{ADDRESS_LINE}</p>
                <div className="mt-6 flex justify-center lg:mt-8">
                  <a
                    className="btn btn-primary btn-icon"
                    href={MAPS.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get directions
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
