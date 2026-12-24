"use client";

import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/shared/logo";
import { ADDRESS_LINE, ROUTES, SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

type NavItem = { label: string; href: string };

/** The navbar carries exactly two links either side of the crest. */
const LEFT: NavItem[] = [{ label: "Menu", href: ROUTES.menu }];
const RIGHT: NavItem[] = [{ label: "Contact", href: ROUTES.contact }];

function MenuItem({
  item,
  side,
  onNavigate,
}: {
  item: NavItem;
  side: "left" | "right";
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const current = pathname === item.href;
  const className = cn(
    "inline-block w-[calc(100%-3rem)] py-4 tracking-[0.04em] transition-colors hover:text-olive xl:my-4 xl:block xl:w-auto",
    current ? "text-olive" : "text-ink",
  );
  const label = (
    <div className="label relative font-heading text-3xl uppercase leading-[0.9] xl:mt-1 xl:text-2xl">
      {item.label}
    </div>
  );
  return (
    <div
      className={cn(
        "menu-item read-more read-more-mobile group relative flex-col xl:before:absolute xl:before:h-[5.5rem] xl:before:w-full xl:before:content-['']",
        side === "left" ? "xl:float-right xl:pr-12" : "xl:float-left xl:pl-12",
      )}
    >
      <Link
        className={className}
        href={item.href}
        onClick={onNavigate}
        aria-current={current ? "page" : undefined}
      >
        {label}
      </Link>
    </div>
  );
}

/**
 * Port of HeaderMain.vue: starts "stuck" (absolute, transparent); scrolling
 * down hides it ("in"), scrolling up reveals it fixed ("out").
 */
export function Header() {
  const headerRef = useRef<HTMLElement>(null);
  const prevY = useRef(0);
  const headerIn = useRef(false);
  const lastRun = useRef(0);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const close = useCallback(() => {
    setOpen(false);
    document.documentElement.classList.remove("menu-open");
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset on route change
  useEffect(() => {
    close();
    const h = headerRef.current;
    if (h) {
      h.classList.add("stuck");
      h.classList.remove("in", "out");
    }
    headerIn.current = false;
    prevY.current = window.scrollY;
  }, [pathname, close]);

  useEffect(() => {
    let timer: number | undefined;
    const toggle = () => {
      const h = headerRef.current;
      if (!h) return;
      const y = window.scrollY;
      const diff = prevY.current - y;
      if (diff < -1) {
        if (y > 90 && !headerIn.current) {
          const delay = h.classList.contains("stuck") ? 500 : 0;
          h.classList.remove("stuck");
          headerIn.current = true;
          window.setTimeout(() => {
            h.classList.add("in");
            h.classList.remove("out");
          }, delay);
        }
      } else if (diff > 1) {
        if (y < 10) {
          h.classList.add("stuck");
          h.classList.remove("in", "out");
        }
        if (y > 90 && headerIn.current) {
          h.classList.remove("in");
          h.classList.add("out");
          headerIn.current = false;
        }
      }
      prevY.current = y;
    };
    // lodash.throttle(fn, 100) — leading + trailing
    const onScroll = () => {
      const now = performance.now();
      const remaining = 100 - (now - lastRun.current);
      if (remaining <= 0) {
        lastRun.current = now;
        toggle();
      } else {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          lastRun.current = performance.now();
          toggle();
        }, remaining);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  const toggleMenu = () => {
    setOpen((o) => !o);
    document.documentElement.classList.toggle("menu-open");
  };

  return (
    <header
      ref={headerRef}
      className="menu dark stuck absolute top-0 left-0 z-[60] w-full max-w-[100vw] bg-paper py-4 text-ink transition-colors md:py-8 xl:py-0"
    >
      <div className="mobile-background absolute top-0 left-0 z-10 min-h-0 w-full bg-cream" />
      <div className="container relative z-20 grid md:h-full xl:items-center">
        <div className="col-span-12 xl:col-span-2">
          <div className="menu-header grid grid-cols-12 items-center xl:hidden">
            <div className="col-span-6 col-start-4">
              <Link
                href={ROUTES.home}
                className="logo m-auto table w-14 transition-colors md:w-16"
                onClick={close}
                aria-label="Qamar Lounge home"
              >
                <Logo sizes="64px" seal />
              </Link>
            </div>
            <div className="col-span-3">
              <button
                type="button"
                className="toggle-wrap float-right"
                onClick={toggleMenu}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
              >
                <div className="toggle hairline relative float-right flex h-12 w-12 flex-col items-end justify-center rounded-xl bg-card px-[.85rem]">
                  <div className="top h-[2px] w-5 rounded-full bg-olive transition" />
                  <div className="bottom mt-1.5 h-[2px] w-5 rounded-full bg-olive transition" />
                  <div className="extra mt-1.5 ml-1 h-[2px] w-3 rounded-full bg-olive opacity-100 transition-[opacity,translate]" />
                </div>
              </button>
            </div>
          </div>
        </div>
        <div className="menu-items col-span-12 translate-y-10 pb-20 md:self-end xl:col-span-10 xl:col-start-2 xl:translate-y-0 xl:self-start xl:pb-0">
          <nav>
            <div className="xl:float-right xl:mt-0 xl:flex xl:w-full xl:items-center xl:justify-center">
              <div className="column-left xl:w-[calc(50%-3rem)]">
                {LEFT.map((item) => (
                  <MenuItem
                    key={item.label}
                    item={item}
                    side="left"
                    onNavigate={close}
                  />
                ))}
              </div>
              <div className="column-middle hidden w-24 xl:block">
                <Link
                  href={ROUTES.home}
                  className="logo hidden origin-center items-center justify-center xl:flex"
                  aria-label="Qamar Lounge home"
                >
                  <Logo className="w-full px-3" seal />
                </Link>
              </div>
              <div className="column-right xl:w-[calc(50%-3rem)]">
                {RIGHT.map((item) => (
                  <MenuItem
                    key={item.label}
                    item={item}
                    side="right"
                    onNavigate={close}
                  />
                ))}
              </div>
            </div>
          </nav>
          <div className="mt-16 border-t border-gold/20 pt-8 xl:hidden">
            <p className="h5 mb-3 text-olive">{SITE.tagline}</p>
            <address className="text-ink-soft not-italic">
              {ADDRESS_LINE}
            </address>
            <a
              className="mt-2 inline-block text-ink underline decoration-gold/40 underline-offset-4"
              href={`mailto:${SITE.email}`}
            >
              {SITE.email}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
