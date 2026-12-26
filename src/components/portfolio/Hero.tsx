import type { CSSProperties } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { TypedGreeting } from "@/components/portfolio/TypedGreeting";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import type { PublicProfile, PublicSocialLink } from "@/lib/api/types";

/**
 * Kartu terminal `$ whoami` / `profile.png — arykurnia` dengan aksen tombol PS
 * (`△ ◯ × □` + gelombang halus) dan sorot radial + gradasi bawah sesuai FigCraft.
 */
function HeroTerminalCard({ profile }: { profile: PublicProfile }) {
  const hasStatusBar = Boolean(profile.role_badge || profile.location);

  return (
    <div className="group/hero relative w-full max-w-[380px]">
      {/* Top-right □ trio */}
      <div
        aria-hidden
        style={{ "--accent-delay": "300ms" } as CSSProperties}
        className="hero-float-b pointer-events-none absolute -top-4 -right-6 z-0 size-[80px] rounded-xl border border-icon-muted/45"
      />
      <div
        aria-hidden
        style={{ "--accent-delay": "380ms" } as CSSProperties}
        className="hero-float-a pointer-events-none absolute -top-7 -right-4 z-0 size-[44px] rounded-md border border-dashed border-icon-muted/45"
      />
      <span
        aria-hidden
        style={{ "--accent-delay": "450ms" } as CSSProperties}
        className="hero-float-c pointer-events-none absolute top-[52px] -right-[22px] z-10 size-2.5 rounded-[2px] bg-icon"
      />

      {/* Top-left △ pair: outline di belakang kartu (z-0), solid kecil di depan tepi (z-10) */}
      <svg
        aria-hidden
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        style={{ "--accent-delay": "340ms" } as CSSProperties}
        className="hero-float-b pointer-events-none absolute top-10 -left-8 z-0 text-icon"
      >
        <polygon
          points="28,3 36,33 4,25"
          stroke="currentColor"
          strokeWidth="1.2"
          opacity="0.4"
          fill="none"
        />
      </svg>
      <svg
        aria-hidden
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        style={{ "--accent-delay": "420ms" } as CSSProperties}
        className="hero-float-c pointer-events-none absolute top-[78px] -left-3.5 z-10 text-icon"
      >
        <polygon points="4,2 18,10 1,18" fill="currentColor" />
      </svg>

      {/* Right-middle × pair */}
      <svg
        aria-hidden
        width="24"
        height="36"
        viewBox="0 0 24 36"
        fill="none"
        style={{ "--accent-delay": "500ms" } as CSSProperties}
        className="hero-float-a pointer-events-none absolute top-[52%] -right-7 z-10 text-icon"
      >
        <path
          d="M2 2L18 18M18 2L2 18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M14 24L22 32M22 24L14 32"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>

      {/* Bottom-right ◯ double ring (transparan) */}
      <span
        aria-hidden
        style={{ "--accent-delay": "560ms" } as CSSProperties}
        className={`hero-float-b pointer-events-none absolute -right-[18px] z-10 flex size-9 items-center justify-center rounded-full border border-icon-muted/50 ${
          hasStatusBar ? "bottom-14" : "bottom-5"
        }`}
      >
        <span className="size-[18px] rounded-full border-[1.5px] border-icon" />
      </span>

      {/* Bottom-left smooth double sine wave */}
      <svg
        aria-hidden
        width="112"
        height="28"
        viewBox="0 0 112 28"
        fill="none"
        style={{ "--accent-delay": "440ms" } as CSSProperties}
        className={`hero-float-wave pointer-events-none absolute -left-9 z-10 text-icon ${
          hasStatusBar ? "bottom-[72px]" : "bottom-8"
        }`}
      >
        <path
          pathLength={1}
          d="M1 9 C 11 0, 21 0, 31 9 S 51 18, 61 9 S 81 0, 91 9 S 105 16, 111 11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
          className="draw-line [animation-delay:420ms]"
        />
        <path
          pathLength={1}
          d="M1 19 C 11 10, 21 10, 31 19 S 51 28, 61 19 S 81 10, 91 19 S 105 26, 111 21"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.38"
          className="draw-line [animation-delay:540ms]"
        />
      </svg>

      {/* Terminal Card */}
      <div className="hero-card-in relative z-[1]">
        <div className="overflow-hidden rounded-lg border border-subtle bg-page shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-[transform,translate,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/hero:-translate-y-1 group-hover/hero:border-strong/35 light:shadow-[0_18px_45px_rgba(0,0,0,0.12)]">
          <div className="relative flex items-center justify-center border-b border-subtle bg-page px-4 py-3">
            <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
              <span className="size-2.5 rounded-full bg-icon-muted/70 transition-colors duration-300 delay-0 group-hover/hero:bg-icon/85" />
              <span className="size-2.5 rounded-full bg-icon-muted/70 transition-colors duration-300 delay-75 group-hover/hero:bg-icon/85" />
              <span className="size-2.5 rounded-full bg-icon-muted/70 transition-colors duration-300 delay-150 group-hover/hero:bg-icon/85" />
            </div>
            <span className="truncate text-[13px] text-fg/90">profile.png — arykurnia</span>
          </div>

          <div className="relative aspect-[380/415] w-full overflow-hidden bg-page">
            {/* Sorot radial lembut bernapas di belakang foto */}
            <div
              aria-hidden
              className="hero-glow pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.05)_38%,transparent_70%)] light:bg-[radial-gradient(circle_at_50%_36%,rgba(0,0,0,0.07)_0%,transparent_70%)]"
            />

            {/* 3 kurva gelombang halus di belakang bagian bawah foto */}
            <svg
              viewBox="0 0 380 415"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden
              className="pointer-events-none absolute inset-0 size-full text-icon-muted opacity-[0.16]"
            >
              <path
                pathLength={1}
                d="M-10 272 C 55 242, 120 302, 190 272 S 325 242, 390 272"
                stroke="currentColor"
                strokeWidth="1.2"
                className="draw-line [animation-delay:350ms]"
              />
              <path
                pathLength={1}
                d="M-10 309 C 55 279, 120 339, 190 309 S 325 279, 390 309"
                stroke="currentColor"
                strokeWidth="1.2"
                className="draw-line [animation-delay:470ms]"
              />
              <path
                pathLength={1}
                d="M-10 346 C 55 316, 120 376, 190 346 S 325 316, 390 346"
                stroke="currentColor"
                strokeWidth="1.2"
                className="draw-line [animation-delay:590ms]"
              />
            </svg>

            {profile.photo && (
              <div className="hero-photo-in absolute inset-0 z-[1]">
                <ApiImage
                  image={profile.photo}
                  alt="Ary Kurnia"
                  sizes="(min-width: 768px) 380px, 0px"
                  priority
                  className="size-full origin-bottom bg-transparent object-cover object-bottom transition-[transform,scale] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform group-hover/hero:scale-[1.03]"
                />
              </div>
            )}

            {/* Gradasi halus tipis di tepi bawah agar menyatu dengan status bar */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-6 bg-gradient-to-t from-page/65 to-transparent"
            />
          </div>

          {hasStatusBar && (
            <div className="flex items-center justify-between gap-4 border-t border-subtle bg-page px-5 py-3 text-[13px]">
              <span className="truncate font-normal text-fg">{profile.role_badge ?? ""}</span>
              <span className="shrink-0 text-muted">{profile.location ?? ""}</span>
            </div>
          )}
        </div>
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
              size="lg"
              icon={<ArrowRightIcon />}
              className="w-full tablet:w-auto"
            >
              View projects
            </ButtonLink>
            <ButtonLink
              href="#contact-me"
              variant="outline"
              size="lg"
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
