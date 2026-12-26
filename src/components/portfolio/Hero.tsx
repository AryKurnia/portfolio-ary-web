import { ArrowDownIcon } from "@/components/icons";
import { ApiImage } from "@/components/ui/ApiImage";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { TypedGreeting } from "@/components/portfolio/TypedGreeting";
import type { PublicProfile, PublicSocialLink } from "@/lib/api/types";

/**
 * Dekorasi hero (kotak outline & zigzag) di kanvas 497×470, warna `icon/default`.
 * Foto berada di antara kotak kecil (belakang) dan zigzag/kotak besar (depan).
 * Saat halaman dibuka garis "digambar" (.draw-line, pathLength=1) berurutan, foto memudar masuk.
 */
const draw = (ms: number) => ({ pathLength: 1, className: "draw-line", style: { animationDelay: `${ms}ms` } });
const ZIGZAG = "0,0 41,-22 67,9 108,-32 154,-22 176,9 239,-14 266,-14 316,9 336,-17 362,0";

function HeroArt({ photo }: { photo: PublicProfile["photo"] }) {
  return (
    <div className="relative aspect-[497/470] w-full max-w-[497px] text-icon" aria-hidden={!photo}>
      <svg viewBox="0 0 497 470" fill="none" className="absolute inset-0 size-full" aria-hidden>
        <rect x="159" y="56" width="92" height="92" stroke="currentColor" strokeWidth="2" {...draw(150)} />
      </svg>
      {photo && (
        <ApiImage
          image={photo}
          alt="Ary Kurnia"
          sizes="(min-width: 768px) 260px, 0px"
          priority
          className="absolute top-0 bottom-[15.3%] left-[11%] h-[84.7%] w-[83%] animate-fade-slow bg-transparent object-contain object-bottom [animation-delay:250ms]"
        />
      )}
      <svg viewBox="0 0 497 470" fill="none" className="absolute inset-0 size-full" aria-hidden>
        <rect x="289" y="261" width="207" height="207" stroke="currentColor" strokeWidth="2" {...draw(300)} />
        {[338, 375, 412].map((y, i) => (
          <polyline
            key={y}
            points={ZIGZAG}
            transform={`translate(1 ${y})`}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="miter"
            {...draw(450 + i * 120)}
          />
        ))}
      </svg>
    </div>
  );
}

/** #home — teks dirender server (SSR/ISR), tanpa skeleton (DESIGN.md §9b). */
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
      // Tinggi = satu layar dikurangi navbar (64 / 71 px), konten di tengah vertikal.
      // svh: tidak melompat saat address bar mobile muncul/hilang. Di 1366×768 hasilnya
      // sama dengan frame desain (697 px); layar lebih tinggi ikut memanjang.
      className="flex min-h-[calc(100svh-64px)] scroll-mt-16 items-center bg-page px-6 py-16 tablet:min-h-[calc(100svh-71px)] tablet:scroll-mt-[71px] tablet:px-10 tablet:py-20 desktop:px-30 desktop:py-24"
    >
      <div className="mx-auto flex w-full max-w-[1126px] flex-col justify-center gap-20 desktop:flex-row desktop:items-center desktop:justify-between desktop:gap-10">
        <div className="flex flex-col">
          {/* Sapaan diketik (TypedGreeting); sisanya naik berurutan 400 / 480 / 560 ms
              sementara sapaan masih diketik (statis bila reduced motion). */}
          <h1 className="text-hero-mobile tablet:text-display-xl">
            <TypedGreeting text={profile.greeting} />
          </h1>
          <p className="mt-4 animate-rise text-body text-muted [animation-delay:400ms] tablet:text-[20px] tablet:leading-7">
            {profile.tagline}
          </p>
          <ButtonLink
            href="#about-me"
            icon={<ArrowDownIcon />}
            className="mt-12 w-full animate-rise [animation-delay:480ms] tablet:w-[280px]"
          >
            Scroll down
          </ButtonLink>
          <SocialLinks links={socialLinks} variant="icon" className="mt-8 animate-rise [animation-delay:560ms]" />
        </div>
        <div className="hidden justify-center tablet:flex desktop:w-[497px] desktop:shrink">
          <HeroArt photo={profile.photo} />
        </div>
      </div>
    </section>
  );
}
