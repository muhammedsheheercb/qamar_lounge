import Image from "next/image";
import { Link } from "next-view-transitions";
import { PHOTOS } from "@/lib/brand";
import { MENU, MENU_GROUPS } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";

const BLURBS: Record<string, string> = {
  food: "Mezze, grills, wraps & crepes",
  shisha: "Al Fakher, Premier Frozen, Savacco",
  drinks: "Mocktails, shakes, coffee & tea",
  desserts: "Kunafa, baklava, waffles",
};

const TILE_PHOTOS: Record<string, { src: string; alt: string }> = {
  food: PHOTOS.adanaKebab,
  shisha: PHOTOS.shishaBowl,
  drinks: {
    src: "/images/qamar-shoot/DSC3424115.jpg",
    alt: "Fresh strawberry mojito with mint and lime paired with mezze at Qamar Lounge",
  },
  desserts: {
    src: "/images/kunafa.jpg",
    alt: "Kunafa topped with crushed pistachio",
  },
};

export function MenuGroups() {
  return (
    <section className="block-text">
      <div className="apply-py">
        <div className="container grid">
          <h2 className="h2 col-span-12 mb-12 self-center text-center text-olive lg:col-span-8 lg:col-start-3 xl:mb-16">
            Lebanese at heart, lounge by nature. Come hungry, linger over
            coffee, stay for the shisha.
          </h2>
        </div>
        <div className="container grid grid-cols-12 gap-y-6">
          {MENU_GROUPS.map((g) => {
            const count = MENU.filter((c) => c.group === g.id).reduce(
              (n, c) => n + c.items.length,
              0,
            );
            return (
              <Link
                key={g.id}
                href={`${ROUTES.menu}#${g.id}`}
                className="group hairline col-span-6 flex flex-col items-center rounded-2xl bg-card p-2 pb-8 text-center shadow-[0_24px_48px_-32px_rgb(63_52_32_/_0.5)] transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_28px_56px_-28px_rgb(63_52_32_/_0.55)] md:pb-12 lg:col-span-3 xl:pb-14"
              >
                <span className="relative mb-6 block aspect-[4/3] w-full overflow-hidden rounded-xl bg-sand md:mb-10">
                  <Image
                    src={TILE_PHOTOS[g.id].src}
                    alt={TILE_PHOTOS[g.id].alt}
                    fill
                    sizes="(min-width: 1024px) 22vw, 46vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
                  />
                </span>
                <span className="font-display text-[2.75rem] leading-[0.85] text-olive uppercase transition-transform duration-300 group-hover:-translate-y-1 md:text-[4rem] xl:text-[4.5rem]">
                  {g.label}
                </span>
                <span className="mt-4 text-sm text-ink-soft">
                  {BLURBS[g.id]}
                </span>
                <span className="mt-3 text-xs tracking-[0.2em] text-ink/70 uppercase">
                  {count} on the menu
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
