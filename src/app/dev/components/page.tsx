import { notFound } from "next/navigation";
import { ArrowRightIcon, PlusIcon, RefreshIcon } from "@/components/icons";
import { CertificateList } from "@/components/portfolio/Certificates";
import { ProjectCard, ProjectCardSkeleton } from "@/components/portfolio/ProjectCard";
import { ProjectCarousel } from "@/components/portfolio/ProjectCarousel";
import { SkillChip, SkillChipSkeleton } from "@/components/portfolio/SkillChip";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { TimelineList } from "@/components/portfolio/Timeline";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "@/components/ui/Pagination";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import type { Image, PublicCertificate, PublicOrganization, PublicProject } from "@/lib/api/types";

export const metadata = { title: "Components (dev)", robots: { index: false } };

/** Galeri komponen dengan data dummy — hanya untuk development (404 di production). */
const img = (n: number): Image => ({
  id: n,
  url: `/dummy/project-${n}-dummy.png`,
  width: 344,
  height: 200,
  mime: "image/webp",
  size: 48_000,
  variants: {},
});

const projects: PublicProject[] = [
  {
    id: 1,
    title: "Nature Music App",
    description: "Relaxing ambient soundscapes with customizable nature mixes, sleep timer, and offline playback.",
    image: img(1),
    images: [img(1)],
    role: "Full-stack",
    team: "solo",
    tech_stack: ["TypeScript", "Next.js", "Tailwind"],
    link_url: "https://example.com",
    repo_url: "https://github.com/example/nature-music",
    repo: { language: "TypeScript", stars: 12, license: "MIT", archived: false, synced_at: "2026-12-24T00:00:00.000Z" },
    show_button: true,
  },
  {
    id: 2,
    title: "FitAI Coach",
    description: "Elevate your fitness journey with AI, personalized workouts, real-time feedback, and more!",
    image: img(2),
    images: [img(2)],
    role: null,
    team: null,
    tech_stack: [],
    link_url: "https://example.com",
    repo_url: null,
    repo: null,
    show_button: true,
  },
  {
    id: 3,
    title: "Personal Portfolio",
    description: "Portfolio site + Content Manager (CMS), powered by its own REST API. Dark/Light theme, responsive, accessible.",
    image: img(3),
    images: [img(3)],
    role: "Full-stack",
    team: "solo",
    tech_stack: ["Next.js", "TypeScript", "hapi", "MariaDB"],
    link_url: null,
    repo_url: "https://github.com/AryKurnia/portfolio-ary-web",
    repo: { language: "TypeScript", stars: 0, license: "MIT", archived: false, synced_at: "2026-12-24T00:00:00.000Z" },
    show_button: false,
  },
];

const group: PublicOrganization = {
  id: 9,
  name: "UKM MAPALA Universitas Handayani Makassar",
  location: null,
  is_current: false,
  positions: [
    { id: 1, title: "Sekretaris Umum", type: "board", type_label: "Board", event_name: null, start_date: "2023-01", end_date: "2025-01", is_current: false, period_label: "2023 – 2025", description: null },
    { id: 2, title: "Ketua Panitia", type: "committee", type_label: "Committee", event_name: "[Nama Acara]", start_date: "2022-01", end_date: "2022-01", is_current: false, period_label: "2022", description: "Contoh summary posisi." },
    { id: 3, title: "Anggota", type: "member", type_label: "Member", event_name: null, start_date: "2020-01", end_date: "2023-01", is_current: false, period_label: "2020 – 2023", description: null },
  ],
};

const certificates: PublicCertificate[] = [
  { id: 1, name: "AWS Certified Cloud Practitioner", issuer: "Amazon Web Services", issued_at: "2025-03", expires_at: "2028-03", credential_id: "ABC-123456", credential_url: "https://example.com/verify", file: { url: "/dummy/certificate.pdf", mime: "application/pdf", width: null, height: null } },
  { id: 2, name: "Certificate name", issuer: "Issuer", issued_at: "2024-11", expires_at: null, credential_id: null, credential_url: "https://example.com/verify", file: { url: "/dummy/project-1-dummy.png", mime: "image/webp", width: 344, height: 200 } },
  { id: 3, name: "Verify link only", issuer: "Issuer", issued_at: "2023-06", expires_at: "2026-06", credential_id: null, credential_url: "https://example.com/verify", file: null },
];

export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto flex max-w-[1126px] flex-col gap-12 px-6 py-12">
      <div className="flex items-center justify-between">
        <BackLink />
        <ThemeToggle />
      </div>
      <section className="flex flex-wrap items-center gap-4">
        <Button>Button</Button>
        <Button size="sm">Button</Button>
        <Button variant="filled">Button</Button>
        <Button variant="filled" size="sm" icon={<PlusIcon />}>Add</Button>
        <Button variant="filled" loading>Saving…</Button>
        <Button size="sm" icon={<ArrowRightIcon />}>See all projects</Button>
      </section>
      <ul className="grid grid-cols-1 gap-6 tablet:grid-cols-2 desktop:grid-cols-3">
        {projects.map((p) => (
          <li key={p.id}><ProjectCard project={p} className="h-full" /></li>
        ))}
        <li><ProjectCardSkeleton className="h-full" /></li>
      </ul>
      <div className="max-w-[375px]">
        <ProjectCarousel projects={projects} trailing={<Button size="sm" icon={<ArrowRightIcon />}>See all</Button>} />
      </div>
      <ul className="flex flex-wrap gap-3">
        <SkillChip skill={{ id: 1, name: "Node.js", logo: img(1) }} />
        <SkillChip skill={{ id: 2, name: "Komunikasi", logo: null }} />
        <SkillChipSkeleton />
        <SkillChipSkeleton wide />
      </ul>
      <Pagination page={1} totalPages={2} href={(p) => `/dev/components?page=${p}`} />
      <Pagination page={5} totalPages={9} href={(p) => `/dev/components?page=${p}`} />
      <TimelineList orgs={[group]} />
      <CertificateList certificates={certificates} />
      <ErrorState title="Couldn't load projects" action={<Button size="sm" icon={<RefreshIcon />}>Try again</Button>} />
      <SiteFooter />
    </main>
  );
}
