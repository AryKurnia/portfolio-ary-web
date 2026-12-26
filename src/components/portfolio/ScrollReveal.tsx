"use client";

import { useEffect } from "react";

/**
 * Animasi muncul saat di-scroll untuk elemen `[data-reveal]` (CSS di globals.css).
 * - Hanya elemen yang masih di bawah layar saat halaman dimuat yang disembunyikan dulu, jadi
 *   konten yang sudah terlihat tidak berkedip.
 * - Elemen tampil begitu bagian atasnya masuk 92% tinggi layar — termasuk yang terlewati saat
 *   lompat ke anchor (#contact-me), sehingga tidak ada section yang tertinggal tersembunyi.
 * - Sekali tampil tidak disembunyikan lagi. `prefers-reduced-motion` → tidak ada yang disembunyikan.
 * Tidak merender apa pun.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fold = () => window.innerHeight * 0.92;
    let pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => {
      const rect = el.getBoundingClientRect();
      // display:none (mis. grid tablet di mobile) → rect kosong; biarkan.
      if (rect.height === 0 || rect.top < fold()) return false;
      el.setAttribute("data-reveal", "hidden");
      return true;
    });

    let frame = 0;
    function update() {
      frame = 0;
      const line = fold();
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top >= line) return true;
        el.setAttribute("data-reveal", "shown");
        return false;
      });
      if (pending.length === 0) stop();
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function stop() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      stop();
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
