import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { DIET_LABEL, DishCard } from "@/components/menu/dish-card";
import { MenuNav } from "@/components/menu/menu-nav";
import { MenuPdfs } from "@/components/menu/menu-pdfs";
import { publicFileExists } from "@/lib/dish-image";
import {
  ALLERGY_NOTICE,
  type Diet,
  MENU,
  MENU_GROUPS,
  type MenuCategory,
} from "@/lib/menu-data";
import { MENU_PDFS, SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "The full Qamar Lounge menu: cold & hot mezze, crepes, burgers, shawarma platters, wraps, shisha, mocktails, shakes, coffee, tea and desserts.",
};

/** Simple drinks read better as compact cards in a tighter grid. */
const COMPACT = new Set([
  "ice-drinks",
  "fresh-juices",
  "soft-drinks",
  "coffees",
  "teas",
  "add-ons",
  "sides",
]);

function Category({ category }: { category: MenuCategory }) {
  const compact = COMPACT.has(category.id);
  return (
    <section
      id={category.id}
      className="scroll-mt-40"
      aria-labelledby={`${category.id}-title`}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-gold/20 pb-4">
        <h3 id={`${category.id}-title`} className="h2 text-ink">
          {category.title}
        </h3>
        {category.note && (
          <p className="text-xs tracking-[0.2em] text-olive uppercase">
            {category.note}
          </p>
        )}
      </div>
      <div
        className={cn(
          "mt-6 grid gap-4! md:mt-8",
          compact
            ? "grid-cols-1! md:grid-cols-2! xl:grid-cols-3!"
            : "grid-cols-1! sm:grid-cols-2! lg:grid-cols-3! 2xl:grid-cols-4!",
        )}
      >
        {category.items.map((item) => (
          <DishCard
            key={item.slug}
            item={item}
            variant={compact ? "compact" : "feature"}
          />
        ))}
      </div>
    </section>
  );
}

export default function MenuPage() {
  const pdfs = MENU_PDFS.map((p) => ({
    ...p,
    available: publicFileExists(p.href),
  }));
  const firstPdf = pdfs.find((p) => p.available);

  return (
    <SiteShell variant="plain">
      <section className="pt-12 pb-10 md:pb-16">
        <div className="container grid text-center">
          <div className="col-span-12 lg:col-span-10 lg:col-start-2">
            <p className="h6 text-ink-soft">✦ {SITE.tagline} ✦</p>
            <h1 className="display-3 mt-4 text-olive">The menu</h1>
            <p className="h5 mx-auto mt-6 max-w-2xl text-ink-soft">
              Mezze to share, grills and wraps, crepes and burgers, a full
              shisha lounge, and a bar of mocktails, shakes, coffee and tea.
            </p>
            {firstPdf && (
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                {pdfs
                  .filter((p) => p.available)
                  .map((p) => (
                    <a
                      key={p.href}
                      className="btn btn-outline-light btn-icon"
                      href={p.href}
                      target="_blank"
                      rel="noopener"
                    >
                      {p.label} PDF
                    </a>
                  ))}
                <a className="btn btn-primary" href="#printable-menu">
                  View &amp; download
                </a>
              </div>
            )}
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-soft">
              {(Object.keys(DIET_LABEL) as Diet[]).map((d) => (
                <li key={d}>
                  <span className="mr-1.5 rounded-full bg-olive/12 px-2 py-0.5 text-xs text-olive-deep">
                    {DIET_LABEL[d].short}
                  </span>
                  {DIET_LABEL[d].long}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <MenuNav
        groups={MENU_GROUPS}
        categories={MENU.map(({ id, title, group }) => ({ id, title, group }))}
      />

      <div className="container mt-12 flex flex-col gap-24 md:mt-16 md:gap-32">
        {MENU_GROUPS.map((g) => (
          <section
            key={g.id}
            id={g.id}
            className="scroll-mt-40"
            aria-labelledby={`${g.id}-heading`}
          >
            <div className="mb-10 flex items-center gap-6 md:mb-14">
              <h2 id={`${g.id}-heading`} className="display-3 text-olive">
                {g.label}
              </h2>
              <span className="h-px flex-1 bg-gradient-to-r from-gold/50 to-transparent" />
            </div>
            <div className="flex flex-col gap-16 md:gap-20">
              {MENU.filter((c) => c.group === g.id).map((c) => (
                <Category key={c.id} category={c} />
              ))}
            </div>
          </section>
        ))}

        <aside
          aria-labelledby="allergy-title"
          className="hairline rounded-2xl bg-card p-6 text-center md:p-10"
        >
          <h2 id="allergy-title" className="h3 text-olive">
            Allergy notice
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-ink-soft">
            {ALLERGY_NOTICE}
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-ink/70">
            Dietary tags are a guide based on the listed ingredients, not an
            allergen guarantee. A discretionary 10% service charge will be added
            to your bill.
          </p>
        </aside>

        <section
          id="printable-menu"
          className="scroll-mt-40 pb-16 md:pb-28"
          aria-labelledby="printable-title"
        >
          <h2 id="printable-title" className="display-3 mb-8 text-olive">
            Printable menu
          </h2>
          <MenuPdfs pdfs={pdfs} />
        </section>
      </div>
    </SiteShell>
  );
}
