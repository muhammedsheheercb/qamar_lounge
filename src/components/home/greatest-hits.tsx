import { Link } from "next-view-transitions";
import { HeroSmoke } from "@/components/shared/hero-smoke";
import { dishImage } from "@/lib/dish-image";
import { findItem, formatPrice } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";
import { type TableItem, TableList } from "./table-list";

const HITS: { slug: string; label: string }[] = [
  { slug: "mixed-mezze", label: "To share" },
  { slug: "lamb-shawarma-platter", label: "Signature" },
  { slug: "falafel", label: "House favourite" },
  { slug: "moutabal", label: "Cold mezze" },
  { slug: "fattoush-salad", label: "Fresh salad" },
  { slug: "chicken-burger", label: "From the grill" },
];

/** "The Qamar table": signature dishes as an editorial, numbered list. */
export function GreatestHits() {
  const items: TableItem[] = HITS.flatMap(({ slug, label }) => {
    const item = findItem(slug);
    if (!item) return [];
    return [
      {
        slug,
        label,
        name: item.name,
        price: formatPrice(item.prices[0].pence),
        description: item.description,
        image: dishImage(slug),
      },
    ];
  });

  return (
    <section className="apply-py block-hits relative z-10 -mt-16 overflow-hidden border-t border-gold/20 bg-[#101317] sm:-mt-10 lg:mt-0">
      {/* Moody warm lounge ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_75%_35%,rgb(200_166_106_/_0.14),transparent_68%),radial-gradient(ellipse_65%_50%_at_18%_85%,rgb(212_137_92_/_0.11),transparent_70%)]"
      />
      {/* Volumetric curling shisha smoke & drifting embers */}
      <HeroSmoke className="z-0 opacity-95" />
      {/* Soft top & bottom atmospheric blends */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-24 bg-gradient-to-b from-[#0e1013] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-24 bg-gradient-to-t from-[#0e1013] to-transparent"
      />
      <div className="container relative z-10">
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
        <div className="mt-8 md:mt-12">
          <TableList items={items} />
        </div>
      </div>
    </section>
  );
}
