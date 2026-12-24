import Image from "next/image";
import { Link } from "next-view-transitions";
import { TextClipReveal } from "@/components/motion/text-clip-reveal";
import { BRAND, PHOTOS } from "@/lib/brand";
import { ROUTES, SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Split panel: a shared mezze table on one half, gatherings copy on the other. */
export function Celebrations({ className }: { className?: string }) {
  return (
    <section className={cn("relative mx-2", className)}>
      <div className="relative h-full w-full">
        <div className="group hairline relative z-10 mb-2 h-[100vw] w-full overflow-hidden rounded-xl bg-sand lg:absolute lg:top-0 lg:right-0 lg:mb-0 lg:h-full lg:w-[calc(50%-.25rem)]">
          <Image
            src={PHOTOS.mezzeSpread.src}
            alt={PHOTOS.mezzeSpread.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-[2000ms] ease-out group-hover:scale-[1.03]"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[rgb(41_40_32_/_0.45)] to-transparent"
            aria-hidden="true"
          />
          <Image
            src={BRAND.crest.src}
            width={BRAND.crest.width}
            height={BRAND.crest.height}
            alt=""
            sizes="96px"
            className="absolute right-5 bottom-5 h-auto w-16 drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)] md:w-20"
          />
        </div>
        <div className="relative h-full w-full rounded-xl bg-transparent">
          <div className="hairline absolute top-0 left-0 h-full w-full rounded-2xl bg-card lg:w-[calc(50%-.25rem)]" />
          <div className="grid">
            <div className="relative col-span-12 lg:col-span-6">
              <p className="absolute top-0 right-0 left-0 m-5 text-center text-xs tracking-[0.3em] text-olive/80 uppercase md:left-auto md:m-6 md:text-right">
                ✦ {SITE.tagline} ✦
              </p>
            </div>
          </div>
          <div className="container relative grid">
            <article className="col-span-12 grid h-full pt-16 pb-10 md:py-28 lg:col-span-6 lg:col-start-1 lg:items-end lg:pt-48 lg:pb-12 xl:min-h-[49vw] xl:pt-64 xl:pb-24">
              <div className="col-span-12 md:col-span-8 lg:col-span-11 xl:col-span-8">
                <TextClipReveal
                  className="display-3 mb-6 font-display text-olive md:mb-8 xl:mb-10"
                  text="Your new celebration spot"
                />
                <div className="editor-text text-ink-soft">
                  <p>
                    Birthdays, family get-togethers or a long catch-up over
                    mezze and shisha — tell us your party size, preferred time
                    and any seating or dietary notes, and we will prepare the
                    lounge for you.
                  </p>
                </div>
                <Link
                  className="btn btn-primary btn-icon mt-6 md:mt-10"
                  href={`${ROUTES.contact}#inquiry`}
                >
                  Plan a gathering
                </Link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
