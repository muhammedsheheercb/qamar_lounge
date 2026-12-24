"use client";

import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/shared/logo";
import { ADDRESS_LINE, MAPS, ROUTES, SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

interface SidebarItem {
  label: string;
  subtitle: string;
  href: string;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Home",
    subtitle: "Qamar Lounge experience",
    href: ROUTES.home,
  },
  {
    label: "Menu",
    subtitle: "Mezze, grills, drinks & desserts",
    href: ROUTES.menu,
  },
  {
    label: "Shisha Lounge",
    subtitle: "Signature blends & late evenings",
    href: `${ROUTES.home}#shisha`,
  },
  {
    label: "Contact",
    subtitle: "Find us in Colindale & enquiries",
    href: ROUTES.contact,
  },
];

function MenuBookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
      <path d="M8 7h8" />
      <path d="M8 11h5" />
    </svg>
  );
}

function ContactIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

/**
 * Editorial luxury navbar inspired by the hanging-arch medallion layout:
 * - Left: `≡ MENU` drawer trigger + quick `OUR MENU` icon link
 * - Center: Hanging double-bordered obsidian & brushed-gold crest shield
 * - Right: Gold clock icon + live lounge status linking to Contact
 * - Slide-over left sidebar drawer containing Home, Menu, Shisha Lounge & Contact.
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

  const openDrawer = useCallback(() => {
    setOpen(true);
    document.documentElement.classList.add("menu-open");
  }, []);

  const toggleMenu = useCallback(() => {
    if (open) close();
    else openDrawer();
  }, [open, close, openDrawer]);

  // Close drawer on route change and reset sticky header state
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

  // Close drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  // Hide-on-scroll-down / reveal-on-scroll-up sticky header behavior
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

  return (
    <>
      <header
        ref={headerRef}
        className="menu dark stuck absolute top-0 left-0 z-[60] w-full max-w-[100vw] text-ink transition-colors"
      >
        <div className="mx-auto flex h-[4rem] w-full max-w-[1600px] items-center justify-between px-4 sm:h-[4.5rem] sm:px-8 lg:h-[5.25rem] lg:px-12">
          {/* Left cluster: Hamburger MENU button + quick OUR MENU link */}
          <div className="flex items-center gap-4 sm:gap-8 lg:gap-10">
            <button
              type="button"
              onClick={toggleMenu}
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={open}
              aria-controls="qamar-sidebar-drawer"
              className="toggle-wrap group inline-flex items-center gap-2.5 py-2 text-ink/90 transition-colors duration-300 hover:text-olive sm:gap-3"
            >
              <span className="flex h-5 w-5 flex-col justify-center gap-[5px]">
                <span className="block h-[1.5px] w-5 rounded-full bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
                <span className="block h-[1.5px] w-5 rounded-full bg-current transition-opacity duration-300" />
                <span className="block h-[1.5px] w-3.5 rounded-full bg-current transition-all duration-300 group-hover:w-5" />
              </span>
              <span className="font-heading text-base tracking-[0.2em] uppercase leading-none sm:text-xl">
                Menu
              </span>
            </button>

            <Link
              href={ROUTES.menu}
              onClick={close}
              className={cn(
                "menu-item group hidden items-center gap-2.5 py-2 transition-colors duration-300 hover:text-olive md:inline-flex",
                pathname === ROUTES.menu ? "text-olive" : "text-ink/85",
              )}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/45 bg-gold/15 text-olive transition-colors duration-300 group-hover:border-gold group-hover:bg-gold/25">
                <MenuBookIcon className="h-3.5 w-3.5" />
              </span>
              <span className="font-heading text-lg tracking-[0.18em] uppercase leading-none sm:text-xl">
                Our Menu
              </span>
            </Link>
          </div>

          {/* Center: Hanging arched obsidian & brushed-gold crest shield */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2">
            <Link
              href={ROUTES.home}
              onClick={close}
              aria-label="Qamar Lounge home"
              className="logo pointer-events-auto group relative flex w-[4.75rem] flex-col items-center justify-end rounded-b-full border-x border-b border-gold/50 bg-[#101317]/95 px-2.5 pt-2 pb-2.5 shadow-[0_18px_38px_-12px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(200,166,106,0.3)] backdrop-blur-md transition-all duration-300 hover:border-gold hover:shadow-[0_22px_44px_-12px_rgba(0,0,0,0.9),0_0_32px_-8px_rgba(212,178,116,0.45)] sm:w-[6.2rem] sm:px-3.5 sm:pt-3 sm:pb-3.5 lg:w-[7.25rem] lg:px-4 lg:pt-3.5 lg:pb-4"
            >
              {/* Double-border inset arch line (signature medallion detail) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[4px] top-0 bottom-[4px] rounded-b-full border-x border-b border-gold/30 transition-colors duration-300 group-hover:border-gold/55"
              />
              <Logo
                className="relative z-[1] w-10 sm:w-14 lg:w-16"
                sizes="72px"
              />
            </Link>
          </div>

          {/* Right cluster: Gold contact icon + Contact page link */}
          <div className="flex items-center">
            <Link
              href={ROUTES.contact}
              onClick={close}
              className={cn(
                "menu-item group inline-flex items-center gap-2 py-2 transition-colors duration-300 hover:text-olive sm:gap-2.5",
                pathname === ROUTES.contact ? "text-olive" : "text-ink/85",
              )}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-gold/50 bg-gold/15 text-olive transition-colors duration-300 group-hover:border-gold group-hover:bg-gold/25 sm:h-7 sm:w-7">
                <ContactIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </span>
              <span className="font-heading text-base tracking-[0.2em] uppercase leading-none sm:text-xl">
                Contact
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Backdrop overlay for the slide-out sidebar */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close navigation menu"
        aria-hidden={!open}
        onClick={close}
        className={cn(
          "fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm transition-opacity duration-400",
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
      />

      {/* Left slide-out luxury sidebar drawer */}
      <aside
        id="qamar-sidebar-drawer"
        aria-label="Site navigation"
        aria-hidden={!open}
        className={cn(
          "fixed top-0 left-0 z-[80] flex h-dvh w-full max-w-[24rem] flex-col justify-between border-r border-gold/25 bg-[#121519]/96 px-7 py-7 text-ink shadow-[24px_0_64px_-16px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-9 sm:py-8",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div>
          {/* Sidebar top bar: brand mark + close button */}
          <div className="flex items-center justify-between border-b border-gold/20 pb-6">
            <Link
              href={ROUTES.home}
              onClick={close}
              className="flex items-center gap-3.5"
            >
              <Logo className="w-10" sizes="40px" />
              <div className="flex flex-col">
                <span className="font-heading text-2xl tracking-[0.16em] text-olive uppercase leading-none">
                  {SITE.name}
                </span>
                <span className="mt-1 text-[11px] tracking-[0.22em] text-ink-soft/80 uppercase">
                  {SITE.tagline}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/30 text-ink/80 transition-colors duration-200 hover:border-gold hover:bg-gold/15 hover:text-olive"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
                className="h-4 w-4"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* Primary navigation links (including Home) */}
          <nav aria-label="Sidebar navigation" className="mt-8">
            <ul className="flex flex-col gap-2">
              {SIDEBAR_ITEMS.map((item) => {
                const isActive =
                  item.href === ROUTES.home
                    ? pathname === ROUTES.home
                    : pathname === item.href;
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group flex items-center justify-between rounded-xl px-4 py-3.5 transition-all duration-300",
                        isActive
                          ? "border border-gold/35 bg-gold/12 text-olive"
                          : "border border-transparent text-ink/90 hover:border-gold/20 hover:bg-card/70 hover:text-olive",
                      )}
                    >
                      <div>
                        <div className="flex items-center gap-2.5 font-heading text-3xl tracking-[0.1em] uppercase leading-none">
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rotate-45 bg-olive"
                            />
                          )}
                          <span>{item.label}</span>
                        </div>
                        <p className="mt-1.5 text-xs tracking-wide text-ink-soft/75">
                          {item.subtitle}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="text-gold/60 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-olive"
                      >
                        →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Sidebar footer: lounge location, email & quick directions */}
        <div className="border-t border-gold/20 pt-6">
          <div className="flex items-center gap-2 text-xs tracking-[0.2em] text-olive uppercase">
            <ContactIcon className="h-3.5 w-3.5" />
            <span>Colindale, London · NW9 5WU</span>
          </div>
          <address className="mt-3 text-sm text-ink-soft not-italic leading-relaxed">
            {ADDRESS_LINE}
          </address>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <a
              href={MAPS.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="text-olive underline decoration-gold/45 underline-offset-4 transition-colors hover:text-gold-light"
            >
              Get directions
            </a>
            <a
              href={`mailto:${SITE.email}`}
              className="text-ink-soft underline decoration-gold/30 underline-offset-4 transition-colors hover:text-ink"
            >
              {SITE.email}
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
