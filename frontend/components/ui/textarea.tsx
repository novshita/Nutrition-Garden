import * as React from "react";
import { cn } from "@/lib/utils";

/** A plain browser <textarea> styled like the Input. Easy to swap when the design changes. */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-[22px] border border-input bg-white/70 px-4 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
