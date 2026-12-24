import { CopyEmail } from "@/components/contact/copy-email";
import { MapEmbed } from "@/components/contact/map-embed";
import { TextClipReveal } from "@/components/motion/text-clip-reveal";
import { MAPS, SITE } from "@/lib/routes";

/** Split panel: map on one half, address and email on the other. */
export function FindUs() {
  const { street, area, city, postcode } = SITE.address;
  return (
    <section className="relative mx-2 my-2">
      <div className="relative h-full w-full">
        <MapEmbed className="z-10 mb-2 h-[100vw] lg:absolute lg:top-0 lg:mb-0 lg:h-full lg:w-[calc(50%-.25rem)]" />
        <div className="relative h-full w-full rounded-2xl bg-transparent">
          <div className="hairline absolute top-0 right-0 h-full w-full rounded-2xl bg-card lg:w-[calc(50%-.25rem)]" />
          <div className="container relative grid">
            <article className="col-span-12 grid h-full py-16 md:py-28 lg:col-span-6 lg:col-start-8 lg:py-16 xl:col-start-7 xl:py-36">
              <div className="col-span-12 md:col-span-10 md:col-start-2 lg:col-span-11 xl:col-span-10 xl:col-start-3">
                <TextClipReveal
                  className="display-3 mb-10 text-olive xl:mb-12"
                  text="Find the lounge"
                />
                <address className="h4 text-ink not-italic">
                  {street}
                  <br />
                  {area}, {city}
                  <br />
                  {postcode}
                </address>
                <a
                  className="mt-6 inline-block break-all text-ink-soft underline decoration-gold/40 underline-offset-4 transition-colors hover:text-olive"
                  href={`mailto:${SITE.email}`}
                >
                  {SITE.email}
                </a>
                <div className="mt-8 flex flex-wrap gap-2">
                  <a
                    className="btn btn-primary btn-icon"
                    href={MAPS.directions}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Directions
                  </a>
                  <CopyEmail />
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
