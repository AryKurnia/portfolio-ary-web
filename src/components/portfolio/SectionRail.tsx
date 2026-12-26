"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { SectionId } from "./sections";

type Mark = { id: SectionId; top: number };

/**
 * Titik penanda section di tepi kanan layar (khusus desktop), sejajar dengan scrollbar bergaya
 * garis timeline (globals.css). Posisi titik = posisi section di halaman diskalakan ke tinggi
 * layar = tempat ujung atas pegangan scrollbar saat section itu berada di atas layar.
 * Titik section aktif tampil seperti penanda "Present" di #experience; hover → label #id.
 * Navigasi utama tetap di navbar, jadi rel ini disembunyikan dari pembaca layar & Tab.
 */
export function SectionRail({ sections, active }: { sections: readonly SectionId[]; active: SectionId }) {
  const [marks, setMarks] = useState<Mark[]>([]);

  useEffect(() => {
    let frame = 0;
    function measure() {
      frame = 0;
      const doc = document.documentElement;
      const view = window.innerHeight;
      const total = doc.scrollHeight;
      if (total <= view + 1) return setMarks([]);
      const next: Mark[] = [];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const y = el.getBoundingClientRect().top + window.scrollY;
        // sedikit menjauh dari tepi atas/bawah layar agar titik tidak terpotong
        next.push({
          id,
          top: Math.min(Math.max((y / total) * view, 10), view - 10),
        });
      }
      setMarks(next);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    // tinggi halaman berubah saat gambar/font termuat → ukur ulang
    const ro = new ResizeObserver(schedule);
    ro.observe(document.body);
    window.addEventListener("resize", schedule);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  if (marks.length === 0) return null;

  return (
    <div aria-hidden className="fixed inset-y-0 right-0 z-50 hidden w-5 desktop:block">
      {marks.map(({ id, top }) => {
        const on = id === active;
        return (
          <a
            key={id}
            href={`#${id}`}
            tabIndex={-1}
            className="group absolute right-0 flex h-4 w-5 -translate-y-1/2 items-center justify-end pr-1"
            style={{ top }}
          >
            <span className="pointer-events-none absolute right-6 rounded-sm border border-subtle bg-page px-1.5 py-0.5 text-caption whitespace-nowrap text-muted opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              #{id}
            </span>
            <span
              className={cn(
                "flex size-2.5 items-center justify-center rounded-full border transition-colors duration-200",
                on ? "border-icon bg-page" : "border-transparent bg-transparent",
              )}
            >
              <span
                className={cn(
                  "rounded-full transition-[width,height,background-color] duration-200",
                  on ? "size-1.5 bg-icon" : "size-1.5 bg-icon-muted/70 group-hover:bg-icon",
                )}
              />
            </span>
          </a>
        );
      })}
    </div>
  );
}
