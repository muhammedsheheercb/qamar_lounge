"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface NavCategory {
  id: string;
  title: string;
  group: string;
}

/**
 * Sticky category bar with scroll-spy. The active chip is kept in view on
 * small screens.
 */
export function MenuNav({
  groups,
  categories,
}: {
  groups: { id: string; label: string }[];
  categories: NavCategory[];
}) {
  const [active, setActive] = useState(categories[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = categories
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, [categories]);

  useEffect(() => {
    const chip = listRef.current?.querySelector<HTMLElement>(
      `[data-id="${active}"]`,
    );
    const list = listRef.current;
    if (!chip || !list) return;
    list.scrollTo({
      left: chip.offsetLeft - list.clientWidth / 2 + chip.clientWidth / 2,
      behavior: "smooth",
    });
  }, [active]);

  // Pin the bar to the bottom edge of the header while the header is on
  // screen, or flush to the top edge when it is not, so no strip of the page
  // ever shows above it. Followed per frame while scrolling, because the
  // header slides and shrinks as it comes and goes.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const header = document.querySelector<HTMLElement>("#app .menu");
    const crest = document.querySelector<HTMLElement>("#app .menu .logo");
    let raf = 0;
    let until = 0;
    const place = () => {
      const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
      const crestBottom = crest ? crest.getBoundingClientRect().bottom : 0;
      // Clear the hanging center crest shield whenever the header is visible
      const top =
        headerBottom > 4
          ? Math.max(0, Math.round(Math.max(headerBottom, crestBottom) + 6))
          : 0;
      nav.style.top = `${top}px`;
      if (nav.getBoundingClientRect().top <= top + 0.5) nav.dataset.stuck = "";
      else delete nav.dataset.stuck;
    };
    const loop = () => {
      place();
      raf = performance.now() < until ? requestAnimationFrame(loop) : 0;
    };
    const onScroll = () => {
      until = performance.now() + 700;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const activeGroup = categories.find((c) => c.id === active)?.group;

  return (
    <nav
      ref={navRef}
      aria-label="Menu categories"
      className="menu-subnav hairline sticky z-40 mx-2 rounded-xl bg-cream/90 backdrop-blur-md"
    >
      <div className="flex items-center gap-3 px-3 py-2 md:px-4">
        <ul className="hidden shrink-0 gap-1 border-r border-gold/20 pr-3 lg:flex">
          {groups.map((g) => (
            <li key={g.id}>
              <a
                href={`#${g.id}`}
                className={cn(
                  "block rounded-lg px-3 pt-2 pb-1.5 font-heading text-lg uppercase transition-colors",
                  activeGroup === g.id
                    ? "text-olive"
                    : "text-ink/70 hover:text-ink",
                )}
              >
                {g.label}
              </a>
            </li>
          ))}
        </ul>
        <ul
          ref={listRef}
          className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((c) => (
            <li key={c.id} className="shrink-0">
              <a
                href={`#${c.id}`}
                data-id={c.id}
                aria-current={active === c.id ? "true" : undefined}
                className={cn(
                  "block rounded-full border px-3.5 pt-2 pb-1.5 font-heading text-base whitespace-nowrap uppercase transition-colors",
                  active === c.id
                    ? "border-gold bg-olive text-paper"
                    : "border-gold/20 text-ink-soft hover:border-gold/60",
                )}
              >
                {c.title}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
