import type * as React from "react";
import { cn } from "@/lib/utils";

/** shadcn/ui Textarea, stripped of default styling so the reference form styles apply. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("w-full", className)}
      {...props}
    />
  );
}

export { Textarea };
