import * as React from "react";
import { cn } from "@/lib/utils";

/** A plain browser <select> styled like the Input. Simple and accessible; easy to swap later. */
export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-full border border-input bg-white/70 px-4 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
