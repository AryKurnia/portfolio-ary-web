"use client";

import type { ComponentType } from "react";
import {
  SocialDiscordIcon,
  SocialFacebookIcon,
  SocialGithubIcon,
  SocialInstagramIcon,
  SocialLinkedinIcon,
  SocialOtherIcon,
  SocialXIcon,
} from "@/components/icons";
import { trackEvent } from "@/lib/api/analytics";
import type { PublicSocialLink, SocialPlatform } from "@/lib/api/types";
import { cn } from "@/lib/cn";

const ICONS: Record<SocialPlatform, ComponentType<{ size?: number }>> = {
  github: SocialGithubIcon,
  facebook: SocialFacebookIcon,
  instagram: SocialInstagramIcon,
  linkedin: SocialLinkedinIcon,
  discord: SocialDiscordIcon,
  x: SocialXIcon,
  other: SocialOtherIcon,
};

/**
 * `Social Links`: Style Icon (hero, ikon 32 di area 44) / Labeled (chip di #contact-me).
 * `label` dari API sudah final; `platform` memilih ikon.
 */
export function SocialLinks({
  links,
  variant,
  className,
}: {
  links: PublicSocialLink[];
  variant: "icon" | "labeled";
  className?: string;
}) {
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap", variant === "icon" ? "gap-3" : "gap-3", className)}>
      {links.map((link) => {
        const Icon = ICONS[link.platform] ?? SocialOtherIcon;
        return (
          <li key={`${link.platform}-${link.url}`}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={variant === "icon" ? link.label : undefined}
              onClick={() =>
                trackEvent({
                  type: "contact_social",
                  path: window.location.pathname,
                  target: link.platform,
                })
              }
              className={cn(
                "flex items-center text-icon transition-opacity",
                variant === "icon"
                  ? "size-11 justify-center rounded-sm hover:opacity-70"
                  : "h-11 gap-2 rounded-sm border border-strong/40 px-3 text-label text-fg hover:bg-surface",
              )}
            >
              <Icon size={variant === "icon" ? 32 : 20} />
              {variant === "labeled" && <span>{link.label}</span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
