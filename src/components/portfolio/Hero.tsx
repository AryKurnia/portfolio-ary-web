import { ArrowRightIcon } from "@/components/icons";
import { TypedGreeting } from "@/components/portfolio/TypedGreeting";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import type { PublicProfile, PublicSocialLink } from "@/lib/api/types";

/**
 * Kartu terminal `$ whoami` / `profile.png — arykurnia` dengan aksen tombol PS
 * (`△ ◯ × □` + gelombang) dan gradasi halus di tepi bawah foto profil.
 */
function HeroTerminalCard({ profile }: { profile: PublicProfile }) {
  const hasStatusBar = Boolean(profile.role_badge || profile.location);

  return (
    <div className="relative w-full max-w-[380px]">
      {/* Kotak outline dekoratif di belakang sudut kanan atas kartu */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-5 -right-5 size-16 rounded-[2px] border border-subtle/80"
      />

      {/* Aksen monokrom tombol PS yang melintasi tepi kartu (sesuai frame FigCraft) */}
      <svg
        aria-hidden
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="pointer-events-none absolute top-14 -left-2.5 z-10 text-icon"
      >
        <polygon points="8,1.5 14.5,13 1.5,13" fill="currentColor" />
        <polygon
          points="9,3.5 14.5,14 3.5,14"
          stroke="currentColor"
          strokeWidth="0.75"
          opacity="0.35"
        />
      </svg>

      <span
        aria-hidden
        className="pointer-events-none absolute top-12 -right-1.5 z-10 size-2.5 bg-icon"
      />

      <svg
        aria-hidden
        width="20"
        height="22"
        viewBox="0 0 20 22"
        fill="none"
        className="pointer-events-none absolute top-1/2 -right-2.5 z-10 -translate-y-1/2 text-icon"
      >
        <path
          d="M2 2L14 14M14 2L2 14"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M11 12L18 19M18 12L11 19"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>

      <span
        aria-hidden
        className="pointer-events-none absolute -right-2.5 bottom-7 z-10 flex size-[22px] items-center justify-center rounded-full border border-icon-muted/40 bg-page"
      >
        <span className="size-3 rounded-full border border-icon" />
      </span>

      <svg
        aria-hidden
        width="56"
        height="18"
        viewBox="0 0 56 18"
        fill="none"
        className="pointer-events-none absolute bottom-12 -left-5 z-10 text-icon"
      >
        <path
          d="M1 7l5.5-5L12 7l5.5-5L23 7l5.5-5L34 7l5.5-5L45 7l5.5-5L55 6"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d="M1 14l5.5-5L12 14l5.5-5L23 14l5.5-5L34 14l5.5-5L45 14l5.5-5L55 13"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.35"
        />
      </svg>

      <div className="relative z-[1] overflow-hidden rounded-md border border-subtle bg-section">
        <div className="relative flex items-center justify-center border-b border-subtle bg-section px-4 py-2.5">
          <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
            <span className="size-2 rounded-full bg-icon-muted/50" />
            <span className="size-2 rounded-full bg-icon-muted/50" />
            <span className="size-2 rounded-full bg-icon-muted/50" />
          </div>
          <span className="truncate text-caption text-muted">profile.png — arykurnia</span>
        </div>

        <div className="relative aspect-[1/1.05] w-full overflow-hidden bg-page">
          <svg
            viewBox="0 0 380 400"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full text-icon-muted opacity-[0.12]"
          >
            <path d="M-10 210c65-36 130 36 195 0s130 36 205 0" stroke="currentColor" strokeWidth="1.2" />
            <path d="M-10 250c65-36 130 36 195 0s130 36 205 0" stroke="currentColor" strokeWidth="1.2" />
            <path d="M-10 290c65-36 130 36 195 0s130 36 205 0" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          {profile.photo && (
            <ApiImage
              image={profile.photo}
              alt="Ary Kurnia"
              sizes="(min-width: 768px) 360px, 0px"
              priority
              className="relative z-[1] size-full animate-fade-slow bg-transparent object-contain object-bottom [animation-delay:250ms]"
            />
          )}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-section via-section/70 to-transparent"
          />
        </div>

        {hasStatusBar && (
          <div className="flex items-center justify-between gap-4 border-t border-subtle bg-section px-4 py-2.5 text-caption text-muted">
            <span className="truncate">{profile.role_badge ?? ""}</span>
            <span className="shrink-0">{profile.location ?? ""}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/** #home — Option 1 `$ whoami` terminal card, dirender server (SSR/ISR) tanpa skeleton. */
export function Hero({
  profile,
  socialLinks,
}: {
  profile: PublicProfile;
  socialLinks: PublicSocialLink[];
}) {
  return (
    <section
      id="home"
      aria-label="Intro"
      className="flex min-h-[calc(100svh-64px)] scroll-mt-16 items-center bg-page px-6 py-16 tablet:min-h-[calc(100svh-71px)] tablet:scroll-mt-[71px] tablet:px-10 tablet:py-20 desktop:px-30 desktop:py-24"
    >
      <div className="mx-auto flex w-full max-w-[1126px] flex-col justify-center gap-14 desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-10">
        <div className="flex flex-col desktop:max-w-[600px]">
          <p className="text-caption text-muted">$ whoami</p>
          <h1 className="mt-3 text-hero-mobile tablet:text-display-xl">
            <TypedGreeting text={profile.greeting} />
          </h1>
          <p className="mt-4 animate-rise text-body text-muted [animation-delay:400ms] tablet:text-[20px] tablet:leading-7">
            {profile.tagline}
          </p>
          <div className="mt-8 flex animate-rise flex-col gap-3 [animation-delay:480ms] tablet:mt-10 tablet:flex-row tablet:items-center">
            <ButtonLink
              href="#project"
              variant="filled"
              size="sm"
              icon={<ArrowRightIcon />}
              className="w-full tablet:w-auto"
            >
              View projects
            </ButtonLink>
            <ButtonLink
              href="#contact-me"
              variant="outline"
              size="sm"
              className="w-full tablet:w-auto"
            >
              Contact me
            </ButtonLink>
          </div>
          <SocialLinks links={socialLinks} variant="icon" className="mt-8 animate-rise [animation-delay:560ms]" />
        </div>
        <div className="hidden justify-center tablet:flex desktop:w-[440px] desktop:shrink-0">
          <HeroTerminalCard profile={profile} />
        </div>
      </div>
    </section>
  );
}
