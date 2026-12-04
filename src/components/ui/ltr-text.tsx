import React from "react";
import { cn } from "@/lib/utils";

/**
 * Isolates inherently LTR technical strings (phone numbers, email addresses,
 * National IDs, prescription IDs, dosages, vital measurements, and URLs)
 * inside RTL layouts so bidirectional rendering never scrambles characters.
 */
export function LtrText({
  children,
  className,
  as: Component = "span",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "span" | "code" | "time" | "div";
}) {
  return (
    <Component
      dir="ltr"
      className={cn("inline-block [unicode-bidi:isolate]", className)}
    >
      {children}
    </Component>
  );
}
