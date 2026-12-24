import { type Diet, formatPrice, type MenuItem } from "@/lib/menu-data";
import { cn } from "@/lib/utils";

export const DIET_LABEL: Record<Diet, { short: string; long: string }> = {
  vegetarian: { short: "V", long: "Vegetarian" },
  "plant-based": { short: "PB", long: "Plant-based protein" },
  spicy: { short: "🌶", long: "Spicy" },
};

export function PriceLine({ item }: { item: MenuItem }) {
  return (
    <span className="whitespace-nowrap">
      {item.prices.map((p, i) => (
        <span key={p.label ?? i}>
          {i > 0 && <span className="px-1.5 text-olive/50">·</span>}
          {p.label && (
            <span className="mr-1 text-xs tracking-[0.15em] text-ink-soft uppercase">
              {p.label}
            </span>
          )}
          {formatPrice(p.pence)}
        </span>
      ))}
    </span>
  );
}

function Badges({ item }: { item: MenuItem }) {
  if (!item.tags?.length && !item.diet?.length && !item.reHeadPence)
    return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5">
      {item.reHeadPence !== undefined && (
        <li className="rounded-full border border-gold/40 px-2.5 py-1 text-[0.7rem] tracking-[0.12em] text-olive uppercase">
          Re-head {formatPrice(item.reHeadPence)}
        </li>
      )}
      {item.tags?.map((t) => (
        <li
          key={t}
          className="rounded-full border border-gold/20 px-2.5 py-1 text-[0.7rem] tracking-[0.12em] text-ink-soft uppercase"
        >
          {t}
        </li>
      ))}
      {item.diet?.map((d) => (
        <li
          key={d}
          title={DIET_LABEL[d].long}
          className="rounded-full bg-olive/12 px-2.5 py-1 text-[0.7rem] tracking-[0.12em] text-olive-deep uppercase"
        >
          <span aria-hidden="true">{DIET_LABEL[d].short}</span>
          <span className="sr-only">{DIET_LABEL[d].long}</span>
        </li>
      ))}
    </ul>
  );
}

interface DishCardProps {
  item: MenuItem;
  /** "feature": roomier card; "compact": denser card for long lists. */
  variant?: "feature" | "compact";
  className?: string;
}

/**
 * Menu card: name, price, description and flavour/diet tags on a cream panel
 * with a hairline gold frame. Text only, so the list stays quick to scan.
 */
export function DishCard({
  item,
  variant = "feature",
  className,
}: DishCardProps) {
  const compact = variant === "compact";
  return (
    <article
      id={item.slug}
      className={cn(
        "hairline group flex h-full scroll-mt-40 rounded-2xl bg-card transition-colors duration-300 hover:border-gold/50",
        "flex-col",
        compact ? "p-4 md:p-5" : "p-5 md:p-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={cn("text-ink", compact ? "h5" : "h4")}>{item.name}</h3>
          <p className={cn("text-olive", compact ? "text-base" : "h5")}>
            <PriceLine item={item} />
          </p>
        </div>
        {item.description && (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft/85">
            {item.description}
          </p>
        )}
        {item.options && (
          <p className="mt-2 text-sm leading-relaxed text-ink-soft/85">
            <span className="text-olive/80">
              {item.reHeadPence !== undefined ? "Flavours: " : "Choose: "}
            </span>
            {item.options.join(", ")}
          </p>
        )}
        {item.note && (
          <p className="mt-2 text-xs text-ink/70 italic">{item.note}</p>
        )}
        <Badges item={item} />
      </div>
    </article>
  );
}
