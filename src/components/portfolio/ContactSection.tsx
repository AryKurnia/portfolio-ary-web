"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { trackEvent } from "@/lib/api/analytics";
import type { PublicSocialLink } from "@/lib/api/types";

/**
 * `#contact-me` aktif (DESIGN.md §4): judul ajakan, kartu email (Email me + Copy email +
 * toast "Email copied"), lalu tautan media sosial berlabel.
 */
export function ContactSection({
  email,
  socialLinks,
}: {
  email: string;
  socialLinks: PublicSocialLink[];
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  async function copyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      trackEvent({
        type: "contact_email",
        path: window.location.pathname,
        target: "copy",
      });
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan bila izin clipboard diblokir browser.
    }
  }

  return (
    <>
      <div className="max-w-[760px]">
        <h3 className="text-heading tablet:text-display">Let&apos;s work together.</h3>
        <p className="mt-3 text-body-sm text-muted tablet:text-body">
          Have a project, a role, or just a question? My inbox is open.
        </p>

        <div className="mt-8 flex flex-col gap-4 rounded-md border border-subtle bg-section p-5 tablet:flex-row tablet:items-center tablet:justify-between tablet:p-6">
          <div className="min-w-0">
            <p className="text-caption text-muted">Email</p>
            <p className="mt-1 break-all text-body font-bold text-fg">{email}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 tablet:flex tablet:shrink-0 tablet:items-center">
            <ButtonLink
              href={`mailto:${email}`}
              variant="filled"
              size="sm"
              icon={<ArrowRightIcon />}
              className="w-full tablet:w-auto"
              onClick={() =>
                trackEvent({
                  type: "contact_email",
                  path: window.location.pathname,
                  target: "mailto",
                })
              }
            >
              Email me
            </ButtonLink>
            <Button variant="outline" size="sm" onClick={copyEmail} className="w-full tablet:w-auto">
              Copy email
            </Button>
          </div>
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-8">
            <p className="text-caption text-muted">Or find me on</p>
            <SocialLinks links={socialLinks} variant="labeled" className="mt-3" />
          </div>
        )}
      </div>

      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-6 bottom-6 z-50 flex animate-fade-in items-center gap-2 rounded-sm bg-button px-4 py-3 text-label font-bold text-on-button shadow-toast"
        >
          <CheckIcon size={16} />
          <span>Email copied</span>
        </div>
      )}
    </>
  );
}
