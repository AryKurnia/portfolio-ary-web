/** Anchor section portofolio, urutan sama dengan navigasi (DESIGN.md §4). */
export const SECTIONS = [
  "home",
  "about-me",
  "skills",
  "project",
  "experience",
  "certificates",
  "contact-me",
] as const;
export type SectionId = (typeof SECTIONS)[number];
