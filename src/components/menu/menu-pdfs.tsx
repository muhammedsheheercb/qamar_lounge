"use client";

import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface PdfEntry {
  label: string;
  href: string;
  available: boolean;
}

/** Embedded PDF viewer with a switch between the printed menus. */
export function MenuPdfs({ pdfs }: { pdfs: PdfEntry[] }) {
  const available = pdfs.filter((p) => p.available);
  const [current, setCurrent] = useState(available[0]?.href);
  const [parent] = useAutoAnimate({ duration: 300 });
  const pdf = available.find((p) => p.href === current);

  if (!pdf) {
    return (
      <p className="hairline rounded-2xl bg-card p-8 text-center text-ink-soft">
        The printable menu is being updated. The full menu above is current.
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <fieldset className="flex gap-1.5">
          <legend className="sr-only">Choose a printable menu</legend>
          {available.map((p) => (
            <button
              key={p.href}
              type="button"
              aria-pressed={p.href === current}
              onClick={() => setCurrent(p.href)}
              className={cn(
                "btn px-4!",
                p.href === current ? "btn-primary" : "btn-outline-light",
              )}
            >
              {p.label}
            </button>
          ))}
        </fieldset>
        <div className="flex gap-1.5">
          <a
            className="btn btn-outline-light"
            href={pdf.href}
            target="_blank"
            rel="noopener"
          >
            View
          </a>
          <a className="btn btn-light" href={pdf.href} download>
            Download
          </a>
        </div>
      </div>
      <div ref={parent} className="mt-4">
        <object
          key={pdf.href}
          data={`${pdf.href}#view=FitH&toolbar=0`}
          type="application/pdf"
          aria-label={`${pdf.label} menu (PDF)`}
          className="hairline block h-[75vh] min-h-[32rem] w-full rounded-2xl bg-card"
        >
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center text-ink-soft">
            <p>Your browser can’t show the PDF here.</p>
            <a
              className="btn btn-primary"
              href={pdf.href}
              target="_blank"
              rel="noopener"
            >
              Open the {pdf.label} menu
            </a>
          </div>
        </object>
      </div>
    </div>
  );
}
