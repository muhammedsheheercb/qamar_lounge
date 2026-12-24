import type * as React from "react";
import { cn } from "@/lib/utils";

/** shadcn/ui Input, stripped of default styling so the reference form styles apply. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("w-full min-w-0", className)}
      {...props}
    />
  );
}

export { Input };
