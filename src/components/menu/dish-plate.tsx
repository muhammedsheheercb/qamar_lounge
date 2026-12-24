import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/utils";

// Rounded so server and browser trig results serialise identically.
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Scalloped porcelain outline: 20 soft lobes around a 95-unit radius. */
const RIM_PATH = (() => {
  const steps = 360;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = 95 + 2.2 * Math.cos(a * 20);
    d += `${i ? "L" : "M"}${r2(100 + r * Math.cos(a))} ${r2(100 + r * Math.sin(a))}`;
  }
  return `${d}Z`;
})();

/** Embossed relief on the rim: one curled leaf per lobe. */
const RELIEF = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2;
  const p = (rad: number, off: number) =>
    `${r2(100 + rad * Math.cos(a + off))} ${r2(100 + rad * Math.sin(a + off))}`;
  return {
    key: i,
    leaf: `M${p(76, -0.1)}Q${p(88, -0.02)} ${p(86, 0.12)}Q${p(80, 0.1)} ${p(76, -0.1)}`,
    curl: `M${p(84, 0.16)}Q${p(90, 0.2)} ${p(88, 0.27)}`,
  };
});

interface DishPlateProps {
  /** Photo from /public/images/<slug>.jpg, when one exists. */
  image?: string;
  alt?: string;
  className?: string;
  sizes?: string;
}

/**
 * White scalloped porcelain plate with an embossed rim and a fine terracotta
 * edge line. The dish photo sits in the well with a feathered edge so the
 * food reads as served on the plate rather than as a framed picture.
 */
export function DishPlate({
  image,
  alt = "",
  className,
  sizes = "(min-width: 1024px) 22vw, 50vw",
}: DishPlateProps) {
  const id = useId().replace(/:/g, "");
  const glaze = `glaze-${id}`;
  const well = `well-${id}`;
  return (
    <div className={cn("relative aspect-square w-full", className)}>
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_18px_22px_rgba(63,52,32,0.2)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={glaze} cx="0.4" cy="0.36" r="0.72">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.75" stopColor="#fbf9f5" />
            <stop offset="1" stopColor="#eee8de" />
          </radialGradient>
          <radialGradient id={well} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.82" stopColor="#ffffff" />
            <stop offset="0.96" stopColor="#f1ece3" />
            <stop offset="1" stopColor="#e6dfd2" />
          </radialGradient>
        </defs>
        <path d={RIM_PATH} fill={`url(#${glaze})`} />
        <path
          d={RIM_PATH}
          fill="none"
          stroke="#b86f4b"
          strokeOpacity="0.85"
          strokeWidth="0.9"
          transform="translate(100 100) scale(0.985) translate(-100 -100)"
        />
        {/* Embossed relief: a pale shadow line with a white highlight above it. */}
        <g fill="none" strokeLinecap="round" strokeWidth="0.9">
          {RELIEF.map((l) => (
            <g key={l.key}>
              <path
                d={l.leaf}
                stroke="#ddd5c6"
                transform="translate(0.5 0.7)"
              />
              <path d={l.leaf} stroke="#ffffff" />
              <path
                d={l.curl}
                stroke="#ddd5c6"
                transform="translate(0.5 0.7)"
              />
              <path d={l.curl} stroke="#ffffff" />
            </g>
          ))}
        </g>
        <circle cx="100" cy="100" r="72" fill={`url(#${well})`} />
        <circle
          cx="100"
          cy="100"
          r="72"
          fill="none"
          stroke="#e2dacb"
          strokeWidth="0.8"
        />
      </svg>
      {image && (
        <div className="absolute inset-[15%] overflow-hidden rounded-full [mask-image:radial-gradient(circle,#000_60%,transparent_71%)]">
          <Image
            src={image}
            alt={alt}
            fill
            sizes={sizes}
            className="scale-110 object-cover"
          />
        </div>
      )}
    </div>
  );
}
