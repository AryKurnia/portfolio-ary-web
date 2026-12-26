import { Suspense } from "react";
import { io } from "next/cache";
import { ArrowRightIcon } from "@/components/icons";
import { CertificateList } from "@/components/portfolio/Certificates";
import { ExperienceColumn } from "@/components/portfolio/ExperienceColumn";
import { Hero } from "@/components/portfolio/Hero";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { ProjectCarousel } from "@/components/portfolio/ProjectCarousel";
import { Section } from "@/components/portfolio/Section";
import { ScrollReveal } from "@/components/portfolio/ScrollReveal";
import { SECTIONS } from "@/components/portfolio/sections";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { SkillTile } from "@/components/portfolio/SkillTile";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { getPortfolio } from "@/lib/api/public";

const SITE_NAME = "Ary Kurnia";

/** Halaman portofolio: satu request `GET /portfolio`, dirender server dan di-cache (ISR). */
async function PortfolioHome() {
  // Tunda render ke request-time agar `next build` (CI/Docker) tidak bergantung pada API aktif.
  await io();
  const { profile, skills, projects, timeline, social_links, certificates } = await getPortfolio();
  // Tanpa sertifikat terbit: section & tautannya disembunyikan, latar contact-me tetap berselang-seling.
  const hasCertificates = certificates.length > 0;
  const sections = hasCertificates ? SECTIONS : SECTIONS.filter((id) => id !== "certificates");

  return (
    <>
      <SiteHeader name={SITE_NAME} sections={sections} />
      <main>
        <Hero profile={profile} socialLinks={social_links} />

        <Section id="about-me" tone="secondary" intro={profile.about} />

        <Section id="skills" tone="primary" staggerChildren>
          {skills.length === 0 ? (
            <p className="text-body-sm text-muted">No skills yet.</p>
          ) : (
            <div className="flex flex-col gap-8 tablet:gap-10">
              {skills.map((group) => (
                // per kategori: muncul saat di-scroll, kotak skill menyusul satu per satu (.skill-pop)
                <div key={group.category.id} data-reveal="">
                  <h3 className="text-title">{group.category.name}</h3>
                  <ul className="mt-3 flex flex-wrap gap-3 tablet:gap-4">
                    {group.items.map((skill, i) => (
                      <SkillTile key={skill.id} skill={skill} index={i} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section id="project" tone="secondary" intro={profile.project_intro} staggerChildren>
          {projects.items.length === 0 ? (
            <p className="rounded-md border border-dashed border-subtle px-6 py-10 text-center text-body-sm text-muted">
              No projects yet.
            </p>
          ) : (
            <>
              <div className="tablet:hidden" data-reveal="">
                <ProjectCarousel
                  projects={projects.items}
                  trailing={
                    projects.has_more && (
                      <ButtonLink href="/projects" size="sm" icon={<ArrowRightIcon />}>
                        See all
                      </ButtonLink>
                    )
                  }
                />
              </div>
              <ul className="hidden grid-cols-2 gap-6 tablet:grid desktop:grid-cols-3">
                {projects.items.map((p, i) => (
                  // stagger per baris (kartu ke-1/2/3 = 0/70/140 ms)
                  <li key={p.id} data-reveal="" style={{ "--reveal-i": i % 3 } as React.CSSProperties}>
                    <ProjectCard project={p} className="h-full" />
                  </li>
                ))}
              </ul>
              {projects.has_more && (
                <ButtonLink
                  href="/projects"
                  size="sm"
                  icon={<ArrowRightIcon />}
                  data-reveal=""
                  className="mt-10 hidden tablet:inline-flex"
                >
                  See all projects
                </ButtonLink>
              )}
            </>
          )}
        </Section>

        <Section id="experience" tone="primary">
          <div className="grid gap-10 tablet:grid-cols-2 desktop:gap-16">
            <ExperienceColumn title="Education" orgs={timeline.education} />
            <ExperienceColumn title="Work & Organization" orgs={timeline.work_organization} column={1} />
          </div>
        </Section>

        {hasCertificates && (
          <Section id="certificates" tone="secondary" staggerChildren>
            <CertificateList certificates={certificates} />
          </Section>
        )}

        <Section id="contact-me" tone={hasCertificates ? "primary" : "secondary"}>
          <p className="text-caption text-muted">Email</p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-1 inline-block text-body underline-offset-4 hover:underline"
          >
            {profile.email}
          </a>
          <SocialLinks links={social_links} variant="labeled" className="mt-10" />
        </Section>
      </main>
      <ScrollReveal />
    </>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-page" aria-busy="true" />}>
      <PortfolioHome />
    </Suspense>
  );
}
