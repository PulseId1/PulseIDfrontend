"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n/language-context";
import { formatDate } from "@/lib/i18n/formatters";

/**
 * Renders the current formatted local date after client mount, avoiding
 * SSR/prerender new Date() instability under Next.js 16 Cache Components.
 */
export function ClientTodayDate({
  className,
  dataNodeId,
}: {
  readonly className?: string;
  readonly dataNodeId?: string;
}) {
  const { language } = useLanguage();
  const [mountedDate, setMountedDate] = useState<Date | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMountedDate(new Date());
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <span className={className} data-node-id={dataNodeId} suppressHydrationWarning>
      {mountedDate ? formatDate(mountedDate, language) : "\u00A0"}
    </span>
  );
}
