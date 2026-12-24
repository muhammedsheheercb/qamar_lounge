import Image from "next/image";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** "crest" for the header mark, "full" for the footer lockup. */
  variant?: "crest" | "lockup" | "full";
  sizes?: string;
  /** Set the crest on a deep-olive seal so the gold reads on light backgrounds. */
  seal?: boolean;
}

/**
 * Official Qamar Lounge crest. The two wrappers let the homepage intro scale
 * the mark (`.logo-mark`) and fade/turn it in (`.logo-mark-inner`).
 */
export function Logo({
  className,
  variant = "crest",
  sizes = "96px",
  seal = false,
}: LogoProps) {
  const asset = BRAND[variant];
  return (
    <span className={cn("logo-mark block", className)}>
      <span className="logo-mark-inner block">
        <Image
          src={asset.src}
          width={asset.width}
          height={asset.height}
          alt="Qamar Lounge"
          // The header renders a mobile and a desktop crest and hides one with
          // CSS. Lazy loading skips the hidden one (and React's preload hint);
          // the visible one is in the viewport, so it loads immediately.
          loading="lazy"
          sizes={sizes}
          className={cn("h-auto w-full", seal && "crest-seal")}
        />
      </span>
    </span>
  );
}
