"use client";

import React, {
  ComponentPropsWithoutRef,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export function AnimatedListItem({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: -12 }}
      animate={{ scale: 1, opacity: 1, y: 0, originY: 0 }}
      exit={{ scale: 0.85, opacity: 0, y: 12 }}
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      layout
      className="mx-auto w-full"
    >
      {children}
    </motion.div>
  );
}

export interface AnimatedListProps extends ComponentPropsWithoutRef<"div"> {
  children: React.ReactNode;
  delay?: number;
  initialCount?: number;
  maxItems?: number;
}

export const AnimatedList = React.memo(
  ({
    children,
    className,
    delay = 1800,
    initialCount = 3,
    maxItems = 4,
    ...props
  }: AnimatedListProps) => {
    const childrenArray = useMemo(
      () => React.Children.toArray(children),
      [children]
    );
    const total = childrenArray.length;
    const startTick = total > 0 ? Math.max(0, Math.min(initialCount, total) - 1) : 0;
    const [tick, setTick] = useState(startTick);

    useEffect(() => {
      if (total <= 1) return;
      const interval = setInterval(() => {
        setTick((prev) => prev + 1);
      }, delay);

      return () => clearInterval(interval);
    }, [delay, total]);

    const itemsToShow = useMemo(() => {
      if (total === 0) return [];
      const count = Math.min(tick + 1, maxItems, total);
      return Array.from({ length: count }, (_, offset) => {
        const step = tick - offset;
        const itemIndex = ((step % total) + total) % total;
        return {
          key: `animated-list-step-${step}`,
          element: childrenArray[itemIndex],
        };
      });
    }, [tick, childrenArray, maxItems, total]);

    return (
      <div
        className={cn("flex flex-col items-center gap-3", className)}
        {...props}
      >
        <AnimatePresence initial={false}>
          {itemsToShow.map((item) => (
            <AnimatedListItem key={item.key}>{item.element}</AnimatedListItem>
          ))}
        </AnimatePresence>
      </div>
    );
  }
);

AnimatedList.displayName = "AnimatedList";
