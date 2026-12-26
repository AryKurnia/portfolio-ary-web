// Generate src/components/icons.tsx dari frontend-handoff/design/assets/{icons,social}/*.svg.
// Warna hardcode (#FFFFFF / #A4A4A4) → currentColor, clip-path dibuang (id bentrok bila inline).
// Jalankan: node scripts/gen-icons.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.env.HANDOFF_ASSETS_DIR ?? "../proyek-portofolio/frontend-handoff/design/assets";
// Ikon sosial berukuran 44 (ikon 32 di tengah area sentuh 44) → crop ke 32.
const viewBoxOverride = {
  ...Object.fromEntries(
    ["discord", "facebook", "github", "instagram", "linkedin"].map((n) => [n, "6 6 32 32"]),
  ),
};

// Nama file di handoff tertukar: eye.svg berisi mata bercoret, eye-off.svg mata biasa.
const rename = { eye: "eye-off", "eye-off": "eye" };

const pascal = (s) => s.replace(/(^|[-.])(\w)/g, (_, __, c) => c.toUpperCase());
const entries = [];
for (const dir of ["icons", "social"]) {
  for (const file of readdirSync(join(root, dir)).sort()) {
    if (!file.endsWith(".svg")) continue;
    const fileName = file.replace(/\.svg$/, "");
    const name = rename[fileName] ?? fileName;
    const svg = readFileSync(join(root, dir, file), "utf8");
    const viewBox = viewBoxOverride[fileName] ?? svg.match(/viewBox="([^"]+)"/)[1];
    const inner = svg
      .replace(/^[\s\S]*?<svg[^>]*>/, "")
      .replace(/<\/svg>\s*$/, "")
      .replace(/<defs>[\s\S]*?<\/defs>/g, "")
      .replace(/\sclip-path="[^"]*"/g, "")
      .replace(/#(FFFFFF|A4A4A4|ffffff|a4a4a4)/g, "currentColor");
    entries.push({ id: (dir === "social" ? "Social" : "") + pascal(name), viewBox, inner });
  }
}

const out = `// AUTO-GENERATED oleh scripts/gen-icons.mjs — jangan diedit manual.
import type { SVGProps } from "react";

type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

function make(viewBox: string, inner: string) {
  function Icon({ size = 16, ...props }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox={viewBox}
        fill="none"
        aria-hidden
        focusable="false"
        {...props}
        dangerouslySetInnerHTML={{ __html: inner }}
      />
    );
  }
  return Icon;
}

${entries
  .map((e) => `export const ${e.id}Icon = make(${JSON.stringify(e.viewBox)}, ${JSON.stringify(e.inner)});`)
  .join("\n")}
`;
writeFileSync("src/components/icons.tsx", out);
console.log(entries.map((e) => e.id + "Icon").join(", "));
