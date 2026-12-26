"use client";

import { API_URL } from "./config";
import type { AnalyticsEventInput } from "./types";

/**
 * Kirim event analitik pengunjung anonim (100% cookieless & non-PII) secara fire-and-forget.
 * Gagal tidak pernah melempar error atau memblokir navigasi/UI.
 */
export function trackEvent(event: AnalyticsEventInput): void {
  try {
    const url = `${API_URL}/analytics/events`;
    const body = JSON.stringify(event);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const sent = navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      if (sent) return;
    }
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit",
    }).catch(() => undefined);
  } catch {
    // Abaikan kegagalan analitik agar tidak mengganggu pengalaman pengunjung.
  }
}
