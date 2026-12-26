"use client";

import { useEffect, useState } from "react";

type Phase = "idle" | "typing" | "done" | "static";
type Frame = { text: string; wait: number };

const TYPE_MS = 45; // per huruf (±15 ms acak supaya terasa manusiawi)
const ERASE_MS = 70; // per backspace
const NOTICE_MS = 380; // jeda "sadar salah ketik" sebelum menghapus
const START_MS = 250;
const BLINKS = 3; // kedipan kursor setelah selesai, lalu kursor hilang
const BLINK_MS = 1060; // = --animate-cursor

/**
 * Posisi salah ketik: dua huruf kecil berurutan di separuh akhir teks yang tertukar
 * ("Kurnia" → "Kurin" → hapus → "Kurnia"). -1 bila tidak ada pasangan yang cocok.
 */
function typoIndex(text: string) {
  const isLower = (c: string | undefined) => !!c && /\p{Ll}/u.test(c);
  for (let k = text.length - 3; k >= Math.floor(text.length / 2); k--) {
    if (isLower(text[k]) && isLower(text[k + 1]) && text[k] !== text[k + 1]) return k;
  }
  return -1;
}

function buildFrames(text: string): Frame[] {
  const frames: Frame[] = [];
  const typed = (s: string) => frames.push({ text: s, wait: TYPE_MS + (Math.random() * 30 - 15) });
  const k = typoIndex(text);
  for (let i = 1; i <= text.length; i++) {
    if (i === k + 1) {
      // ketik dua huruf tertukar, berhenti sejenak, hapus keduanya
      const before = text.slice(0, k);
      typed(before + text[k + 1]);
      typed(before + text[k + 1] + text[k]);
      frames[frames.length - 1].wait += NOTICE_MS;
      frames.push({ text: before + text[k + 1], wait: ERASE_MS });
      frames.push({ text: before, wait: ERASE_MS });
    }
    typed(text.slice(0, i));
  }
  return frames;
}

/**
 * Sapaan hero yang "diketik" per huruf dengan kursor kotak, termasuk satu salah ketik yang
 * dihapus lalu diperbaiki. Setelah selesai kursor berkedip 3× lalu hilang.
 *
 * - Teks lengkap selalu ada di HTML sekali: "ghost" transparan (opacity 0, tetap terbaca
 *   pembaca layar & mesin pencari) yang juga menjaga tinggi baris → tanpa pergeseran layout.
 *   Lapisan ketikan di atasnya aria-hidden.
 * - Tanpa JS / prefers-reduced-motion: teks tampil langsung (CSS di globals.css → .typed-*).
 *   Bila JS gagal dimuat, ghost tetap muncul setelah 2,5 s.
 */
export function TypedGreeting({ text }: { text: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState("");
  const [cursor, setCursor] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("static");
      return;
    }
    const frames = buildFrames(text);
    let i = 0;
    let timer = window.setTimeout(function tick() {
      if (i === 0) setPhase("typing");
      if (i < frames.length) {
        setShown(frames[i].text);
        timer = window.setTimeout(tick, frames[i++].wait);
        return;
      }
      setPhase("done");
      timer = window.setTimeout(() => setCursor(false), BLINKS * BLINK_MS);
    }, START_MS);
    return () => window.clearTimeout(timer);
  }, [text]);

  return (
    <span className="relative block" data-typing={phase}>
      <span className="typed-ghost block">
        {text}
      </span>
      {phase !== "static" && (
        <span aria-hidden className="absolute inset-0 block">
          {shown.slice(0, -1)}
          {/* Huruf terakhir + kursor tidak boleh terpisah baris. Kursor diposisikan absolute
              dari jangkar inline kosong: tidak ikut lebar baris (tidak "turun" seperti di-enter)
              dan tidak ikut tinggi baris (teks tidak bergeser saat kursor hilang). */}
          <span className="whitespace-nowrap">
            {shown.slice(-1)}
            {cursor && phase !== "idle" && (
              <span className="relative">
                <span
                  className={`absolute top-[0.02em] left-[0.05em] h-[0.85em] w-[0.55em] bg-current ${
                    phase === "done" ? "animate-cursor" : ""
                  }`}
                />
              </span>
            )}
          </span>
        </span>
      )}
    </span>
  );
}
