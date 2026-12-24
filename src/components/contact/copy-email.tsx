"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** Copies the lounge email to the clipboard, with a polite live status. */
export function CopyEmail({ className }: { className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn("btn btn-outline-light", className)}
      aria-describedby="copy-email-status"
    >
      {state === "copied"
        ? "Copied ✓"
        : state === "failed"
          ? "Copy failed"
          : "Copy email"}
      <span id="copy-email-status" className="sr-only" aria-live="polite">
        {state === "copied"
          ? `${SITE.email} copied to clipboard`
          : state === "failed"
            ? "Could not copy. Please select the address manually."
            : ""}
      </span>
    </button>
  );
}
