/** Mode warna mengikuti variable collection `Color` di FigCraft: Dark (default) & Light. */
export type ColorMode = "Dark" | "Light";

export const THEME_STORAGE_KEY = "color-mode";

/**
 * Dijalankan di <head> sebelum paint agar tidak ada kilatan tema yang salah.
 * Dark adalah default desain; Light hanya bila pengguna memilihnya lewat Theme Toggle.
 */
export const themeInitScript = `try{if(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)})==="Light")document.documentElement.dataset.color="Light"}catch(e){}`;

export function readColorMode(): ColorMode {
  return document.documentElement.dataset.color === "Light" ? "Light" : "Dark";
}

export function applyColorMode(mode: ColorMode) {
  const root = document.documentElement;
  if (mode === "Light") root.dataset.color = "Light";
  else delete root.dataset.color;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // storage diblokir (mis. private mode) — tema tetap berlaku untuk sesi ini
  }
}
