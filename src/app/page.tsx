import { Suspense } from "react";
import { io } from "next/cache";
import { CertificateList } from "@/components/portfolio/Certificates";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { ExperienceColumn } from "@/components/portfolio/ExperienceColumn";
import { Hero } from "@/components/portfolio/Hero";
import { PageViewTracker } from "@/components/portfolio/PageViewTracker";
import { HomeProjectsSection } from "@/components/portfolio/ProjectsShowcase";
import { Section } from "@/components/portfolio/Section";
import { ScrollReveal } from "@/components/portfolio/ScrollReveal";
import { SECTIONS } from "@/components/portfolio/sections";
import { SiteFooter } from "@/components/portfolio/SiteFooter";
import { SiteHeader } from "@/components/portfolio/SiteHeader";
import { SkillChip } from "@/components/portfolio/SkillChip";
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
      <SiteHeader name={SITE_NAME} sections={sections} socialLinks={social_links} />
      <main>
        <Hero profile={profile} socialLinks={social_links} />

        <Section id="about-me" tone="secondary" intro={profile.about} />

        <Section id="skills" tone="primary" staggerChildren>
          {skills.length === 0 ? (
            <p className="text-body-sm text-muted">No skills yet.</p>
          ) : (
            <ul className="flex flex-wrap gap-3" data-reveal="">
              {skills.map((skill, i) => (
                <SkillChip key={skill.id} skill={skill} index={i} />
              ))}
            </ul>
          )}
        </Section>

        <Section id="project" tone="secondary" intro={profile.project_intro} staggerChildren>
          <HomeProjectsSection
            projects={projects.items}
            hasMore={projects.has_more}
            skills={skills}
          />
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
          <ContactSection email={profile.email} socialLinks={social_links} />
        </Section>
      </main>
      <SiteFooter />
      <Suspense>
        <PageViewTracker />
      </Suspense>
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
