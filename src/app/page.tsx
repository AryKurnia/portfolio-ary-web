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
import { safeJsonLd, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

/** Halaman portofolio: satu request `GET /portfolio`, dirender server dan di-cache (ISR). */
async function PortfolioHome() {
  // Tunda render ke request-time agar `next build` (CI/Docker) tidak bergantung pada API aktif.
  await io();
  const { profile, skills, projects, timeline, social_links, certificates } = await getPortfolio();
  // Tanpa sertifikat terbit: section & tautannya disembunyikan, latar contact-me tetap berselang-seling.
  const hasCertificates = certificates.length > 0;
  const sections = hasCertificates ? SECTIONS : SECTIONS.filter((id) => id !== "certificates");

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        inLanguage: "id",
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: SITE_NAME,
        url: SITE_URL,
        jobTitle: profile.role_badge || "Web & Back-End Developer",
        description: profile.about || SITE_DESCRIPTION,
        ...(profile.photo?.url ? { image: profile.photo.url } : {}),
        ...(profile.email ? { email: `mailto:${profile.email}` } : {}),
        ...(profile.location
          ? { address: { "@type": "PostalAddress", addressLocality: profile.location } }
          : {}),
        sameAs: social_links.map((s) => s.url),
        knowsAbout: skills.map((s) => s.name),
        ...(timeline.education.length > 0
          ? {
              alumniOf: timeline.education.map((edu) => ({
                "@type": "EducationalOrganization",
                name: edu.name,
              })),
            }
          : {}),
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/#profilepage`,
        url: SITE_URL,
        name: SITE_TITLE,
        mainEntity: { "@id": `${SITE_URL}/#person` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
      />
      <SiteHeader name={SITE_NAME} sections={sections} socialLinks={social_links} />
      <main id="main-content">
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
