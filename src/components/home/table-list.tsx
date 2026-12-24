"use client";

import { Link } from "next-view-transitions";
import { useState } from "react";
import { DishPlate } from "@/components/menu/dish-plate";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

export interface TableItem {
  slug: string;
  name: string;
  label: string;
  price: string;
  description?: string;
  image?: string;
}

/**
 * Editorial dish list: big numbered rows on the left, and on wide screens a
 * porcelain plate on the right that changes to whichever row is hovered or
 * focused. On small screens each row carries its own small plate.
 */
export function TableList({ items }: { items: TableItem[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid items-start gap-y-8">
      <ol className="col-span-12 border-t border-line lg:col-span-7">
        {items.map((d, i) => (
          <li key={d.slug} className="border-b border-line">
            <Link
              href={`${ROUTES.menu}#${d.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 py-5 md:grid-cols-[3.5rem_minmax(0,1fr)_auto] md:py-7"
            >
              <span
                className={cn(
                  "font-heading text-lg transition-colors md:text-xl",
                  i === active ? "text-terracotta" : "text-ink/40",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="h6 block text-olive">{d.label}</span>
                <span
                  className={cn(
                    "h2 mt-1 block text-ink max-md:text-[1.75rem]! max-md:leading-[1.05]! transition-[color,translate] duration-500 lg:group-hover:translate-x-3",
                    i === active && "lg:text-olive-deep",
                  )}
                >
                  {d.name}
                </span>
                {d.description && (
                  <span className="mt-1 line-clamp-2 block max-w-xl text-sm text-ink-soft">
                    {d.description}
                  </span>
                )}
              </span>
              <span className="flex items-center gap-3">
                <span className="h4 whitespace-nowrap text-olive">
                  {d.price}
                </span>
                <DishPlate
                  image={d.image}
                  alt=""
                  sizes="80px"
                  className="w-16 shrink-0 sm:w-20 lg:hidden"
                />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div
        className="sticky top-28 col-span-5 col-start-8 hidden lg:block"
        aria-hidden="true"
      >
        <div className="relative aspect-square w-full">
          {items.map((d, i) => (
            <DishPlate
              key={d.slug}
              image={d.image}
              sizes="40vw"
              className={cn(
                "absolute inset-0 transition-[opacity,rotate,scale] duration-700 ease-out",
                i === active
                  ? "rotate-0 scale-100 opacity-100"
                  : "-rotate-12 scale-95 opacity-0",
              )}
            />
          ))}
        </div>
        <p className="mt-4 text-center font-heading text-sm tracking-[0.2em] text-ink/60 uppercase">
          {items[active].name} · {items[active].price}
        </p>
      </div>
    </div>
  );
}
