import { Link } from "next-view-transitions";
import { TextClipReveal } from "@/components/motion/text-clip-reveal";
import { Shisha3D } from "@/components/shisha/shisha-3d";
import { formatPrice, MENU } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";
import { MobileScene } from "./mobile-scene";

const shisha = MENU.find((c) => c.id === "shisha-lounge");

/** Shisha lounge: ambient 3D shisha over wobble text, with the three ranges. */
export function ShishaLounge() {
  const ranges = shisha?.items ?? [];
  return (
    <section className="section-mobile-app" id="shisha">
      <div className="scheme-olive apply-py border-y border-gold/30 bg-paper">
        <div className="container relative grid lg:static lg:items-center">
          <div className="col-span-12 w-64 justify-self-center md:w-80 md:max-w-xl lg:relative lg:col-span-5 lg:col-start-1 lg:w-full lg:max-w-xl lg:self-auto xl:col-start-2">
            <MobileScene text={"Shisha\nlounge"} color="#56633f">
              <Shisha3D />
            </MobileScene>
          </div>
          <article className="col-span-12 mt-16 lg:col-span-5 lg:col-start-7 lg:mt-0">
            <TextClipReveal
              className="display-3 mr-auto w-2/3 text-olive md:mr-[initial] md:w-[initial]"
              text="Shisha, flavours, moments"
            />
            <div className="grid">
              <div className="col-span-12 xl:col-span-10">
                <p className="mt-6 text-ink-soft">
                  Three ranges, one slow evening. Pick your blend, settle into
                  the lounge and call for a re-head whenever you are ready.
                </p>
              </div>
            </div>
            <ul className="mt-8 flex flex-col gap-3 xl:mt-10">
              {ranges.map((r) => (
                <li
                  key={r.slug}
                  className="hairline rounded-xl bg-card/60 px-5 py-4 transition-colors duration-300 hover:bg-card"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="h4 text-ink">{r.name}</span>
                    <span className="h5 text-olive">
                      {formatPrice(r.prices[0].pence)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">
                    {r.reHeadPence !== undefined &&
                      `Re-head ${formatPrice(r.reHeadPence)} · `}
                    {r.options?.slice(0, 4).join(", ")}
                    {r.options && r.options.length > 4 && " & more"}
                  </p>
                </li>
              ))}
            </ul>
            {shisha?.note && (
              <p className="mt-4 text-xs text-ink/70">{shisha.note}</p>
            )}
            <Link
              className="btn btn-light btn-icon mt-8 w-full md:block md:w-fit xl:mt-10"
              href={`${ROUTES.menu}#shisha-lounge`}
            >
              View the shisha menu
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
