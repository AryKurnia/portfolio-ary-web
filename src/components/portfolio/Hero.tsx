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
    <div className="relative w-full max-w-[420px] px-4 py-4 tablet:px-6">
      {/* Aksen monokrom tombol PS & gelombang di belakang kartu */}
      <svg
        viewBox="0 0 468 420"
        fill="none"
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full text-icon-muted/50"
      >
        {/* Kotak outline kecil kanan atas */}
        <rect x="412" y="14" width="38" height="38" stroke="currentColor" strokeWidth="1.5" />
        {/* △ kiri atas */}
        <polygon points="16,136 28,116 40,136" stroke="currentColor" strokeWidth="1.5" />
        {/* × kanan tengah */}
        <path d="M430 220L446 236M446 220L430 236" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        {/* ◯ kanan bawah */}
        <circle cx="436" cy="322" r="14" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="436" cy="322" r="7" stroke="currentColor" strokeWidth="1" opacity="0.6" />
        {/* Gelombang halus kiri bawah */}
        <path
          d="M4 338c14-12 28 12 42 0s28 12 42 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M4 356c14-12 28 12 42 0s28 12 42 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>

      <div className="relative overflow-hidden rounded-md border border-subtle bg-section shadow-dialog">
        <div className="relative flex items-center justify-center border-b border-subtle px-4 py-2.5">
          <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-icon-muted/40" />
            <span className="size-2.5 rounded-full bg-icon-muted/40" />
            <span className="size-2.5 rounded-full bg-icon-muted/40" />
          </div>
          <span className="truncate text-caption text-muted">profile.png — arykurnia</span>
        </div>

        <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-page/40">
          {profile.photo && (
            <ApiImage
              image={profile.photo}
              alt="Ary Kurnia"
              sizes="(min-width: 768px) 360px, 0px"
              priority
              className="size-full animate-fade-slow bg-transparent object-contain object-bottom [animation-delay:250ms]"
            />
          )}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-section via-section/50 to-transparent"
          />
        </div>

        {hasStatusBar && (
          <div className="flex items-center justify-between gap-4 border-t border-subtle px-4 py-2.5 text-caption text-muted">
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
