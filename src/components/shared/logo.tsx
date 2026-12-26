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
          priority
          sizes={sizes}
          className={cn(
            "h-auto w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] brightness-110 contrast-110",
            seal && "crest-seal",
          )}
        />
      </span>
    </span>
  );
}
