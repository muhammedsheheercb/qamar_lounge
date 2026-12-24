import { Link } from "next-view-transitions";
import { dishImage } from "@/lib/dish-image";
import { findItem, formatPrice } from "@/lib/menu-data";
import { ROUTES } from "@/lib/routes";
import { type TableItem, TableList } from "./table-list";

const HITS: { slug: string; label: string }[] = [
  { slug: "mixed-mezze", label: "To share" },
  { slug: "lamb-shawarma-platter", label: "Signature" },
  { slug: "falafel", label: "House favourite" },
  { slug: "stuffed-vine-leaves", label: "Mezze" },
  { slug: "kunafa", label: "Sweet finish" },
  { slug: "baklava", label: "Sweet finish" },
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
    <section className="apply-py block-hits pattern-star relative bg-cream">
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
        <div className="mt-8 md:mt-12">
          <TableList items={items} />
        </div>
      </div>
    </section>
  );
}
