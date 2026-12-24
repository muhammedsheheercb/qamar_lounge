import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { Marquee } from "./marquee";

interface CinemaTitleProps {
  /** Filled red phrase (followed by a dot). */
  primary: string;
  /** Outlined phrase. */
  secondary: string;
  className?: string;
  /** Extra size classes, e.g. "!text-9xl md:!text-10xl". */
  sizeClassName?: string;
}

function Sentence({
  primary,
  secondary,
  sizeClassName,
}: Omit<CinemaTitleProps, "className">) {
  return (
    <div className="owow-sentence mx-4 inline-flex gap-4">
      <div className="flex">
        {[0, 1].map((i) => (
          <Fragment key={i}>
            <div
              className={cn(
                "display-2 flex items-center whitespace-nowrap text-olive",
                sizeClassName,
              )}
            >
              {primary}&nbsp;
              <div className="h-4 w-4 rotate-45 bg-terracotta" />
              &nbsp;
            </div>
            <div
              // Not merged with cn(): tailwind-merge would drop the custom
              // text-outline-gold utility as a conflicting text colour.
              className={`display-2 text-outline-gold flex items-center whitespace-nowrap text-paper ${sizeClassName ?? ""}`}
            >
              {secondary}&nbsp;
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/**
 * Three alternating marquee rows ("partial-cinema-title" on the reference).
 * Rows without data-offset start at x:-10% with velocity .004; the third row
 * uses velocity .003 and no offset.
 */
export function CinemaTitle({
  primary,
  secondary,
  className,
  sizeClassName,
}: CinemaTitleProps) {
  const rows = [
    { direction: "ltr", velocity: 0.004, offset: "-10%" },
    { direction: "rtl", velocity: 0.004, offset: "-10%" },
    { direction: "ltr", velocity: 0.003, offset: undefined },
  ] as const;

  return (
    <div
      className={cn(
        "partial-cinema-title flex w-full flex-col gap-8",
        className,
      )}
    >
      {rows.map((row) => (
        <Marquee
          key={`${row.direction}-${row.velocity}`}
          className="cinema-title"
          direction={row.direction}
          velocity={row.velocity}
          offset={row.offset}
        >
          <Sentence
            primary={primary}
            secondary={secondary}
            sizeClassName={sizeClassName}
          />
        </Marquee>
      ))}
    </div>
  );
}
