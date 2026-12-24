"use client";

import { Link } from "next-view-transitions";
import { useEffect, useState } from "react";
import { MAPS, ROUTES } from "@/lib/routes";

const BTN = "btn btn-outline-light flex-1 px-2! text-center";

/** Floating quick-actions bar. Hidden while the footer is in view. */
export function BottomMenu() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) =>
      setHidden(entry.isIntersecting),
    );
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  return (
    <div
      className="bottom-menu fixed bottom-[24px] left-[50%] z-50 flex w-[calc(100vw-1rem)] translate-x-[-50%] flex-col transition-transform delay-[2600ms] md:w-[26rem]"
      style={hidden ? { display: "none" } : undefined}
    >
      <nav aria-label="Quick actions" className="relative">
        <div className="hairline flex flex-grow gap-x-1.5 rounded-xl bg-cream/95 p-1.5 text-ink shadow-[0_20px_40px_-16px_rgb(41_40_32_/_0.45)] backdrop-blur md:flex-grow-0">
          <Link className={BTN} href={ROUTES.menu}>
            Menu
          </Link>
          <Link className={BTN} href={`${ROUTES.contact}#inquiry`}>
            Inquire
          </Link>
          <a
            className={BTN}
            href={MAPS.directions}
            target="_blank"
            rel="noopener noreferrer"
          >
            Directions
          </a>
        </div>
      </nav>
    </div>
  );
}
