import { Link } from "next-view-transitions";
import { DishPlate } from "@/components/menu/dish-plate";
import { dishImage } from "@/lib/dish-image";
import { findItem, formatPrice, type MenuItem } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

const HITS: { slug: string; label: string }[] = [
  { slug: "mixed-mezze", label: "To share" },
  { slug: "lamb-shawarma-platter", label: "Signature" },
  { slug: "falafel", label: "House favourite" },
  { slug: "stuffed-vine-leaves", label: "Mezze" },
  { slug: "kunafa", label: "Sweet finish" },
  { slug: "baklava", label: "Sweet finish" },
];

/** Card backgrounds, in turn: terracotta, deep olive, roasted brown. */
const TONES = [
  "bg-[linear-gradient(160deg,#9a4f30,#6e3220)]",
  "bg-[linear-gradient(160deg,#55623f,#323b27)]",
  "bg-[linear-gradient(160deg,#7a5a35,#4a3420)]",
];

/**
 * Signature dishes as tall, colour-blocked cards: label and price on top, the
 * dish on a porcelain plate in the middle, name and description below.
 */
export function GreatestHits() {
  const items = HITS.flatMap(({ slug, label }) => {
    const item = findItem(slug);
    return item ? [{ item, label, image: dishImage(slug) }] : [];
  }) as { item: MenuItem; label: string; image?: string }[];

  return (
    <section className="apply-py block-hits overflow-hidden">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="h6 flex items-center gap-2 text-terracotta">
              <span
                className="size-1.5 rounded-full bg-terracotta"
                aria-hidden="true"
              />
              The Qamar table
            </p>
            <h2 className="display-3 mt-3 text-olive">
              Shared. <span className="text-terracotta">Properly</span> shared.
            </h2>
          </div>
          <Link href={ROUTES.menu} className="btn btn-outline-light btn-icon">
            Full menu
          </Link>
        </div>
      </div>
      <ul className="container mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] md:mt-12 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3 lg:gap-6">
        {items.map(({ item, label, image }, i) => (
          <li
            key={item.slug}
            className="w-[80%] shrink-0 snap-start sm:w-[60%] md:w-auto"
          >
            <Link
              href={`${ROUTES.menu}#${item.slug}`}
              className={cn(
                "group flex h-full flex-col rounded-[1.75rem] p-6 text-paper shadow-[0_30px_60px_-34px_rgb(41_40_32/0.7)] ring-1 ring-white/10 transition-transform duration-500 hover:-translate-y-1.5 xl:p-7",
                TONES[i % TONES.length],
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-heading text-lg tracking-[0.08em] text-gold-light uppercase">
                  {label}
                </span>
                <span className="rounded-full border border-paper/50 px-3 py-0.5 font-heading text-lg">
                  {formatPrice(item.prices[0].pence)}
                </span>
              </div>
              <DishPlate
                image={image}
                alt={item.name}
                sizes="(min-width: 1024px) 24vw, (min-width: 768px) 36vw, 64vw"
                className="mx-auto my-6 w-[78%] transition-transform duration-700 group-hover:scale-105 group-hover:rotate-12"
              />
              <h3 className="h3 mt-auto">{item.name}</h3>
              {item.description && (
                <p className="mt-2 line-clamp-2 text-sm text-paper/75">
                  {item.description}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
