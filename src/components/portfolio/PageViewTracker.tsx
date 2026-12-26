"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/api/analytics";

/** Mencatat `page_view` anonim (cookieless & non-PII) sekali per perpindahan path. */
export function PageViewTracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackEvent({
      type: "page_view",
      path: pathname,
      referrer: document.referrer || null,
    });
  }, [pathname]);

  return null;
}
