"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { Alert } from "@/components/ui/Alert";
import { BackLink } from "@/components/ui/BackLink";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { hasAccessToken, isSessionExpiredNoted, login } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/errors";

const noopSubscribe = () => () => {};

/** Pesan Alert dari `error.code` / status (Panduan Integrasi §Konvensi), bukan dari `message`. */
function alertFor(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "INVALID_CREDENTIALS":
        return "Invalid username or password.";
      case "TOO_MANY_REQUESTS":
        return "Too many attempts. Try again later.";
      case "VALIDATION_ERROR":
        return error.details[0]?.message ?? "Some fields are invalid.";
      case "NETWORK_ERROR":
        return "Couldn't reach the server. Check your connection and try again.";
    }
  }
  return "Something went wrong. Try again.";
}

/**
 * Admin Login (03 · Admin Login — Option 1 Terminal).
 * Tablet/desktop: kartu terminal 440 px di tengah; mobile: selebar layar.
 * Berhasil → access token di memori, cookie refresh dipasang API → /admin.
 */
export function LoginForm() {
  const router = useRouter();
  const [alert, setAlert] = useState<string | null>(null);
  const expired = useSyncExternalStore(noopSubscribe, isSessionExpiredNoted, () => false);
  const [touched, setTouched] = useState(false);
  const shownAlert = alert ?? (expired && !touched ? "Your session has expired. Please log in again." : null);
  const [submitting, setSubmitting] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (hasAccessToken()) {
      router.replace("/admin");
    }
  }, [router]);

  useLayoutEffect(() => {
    const password = passwordRef.current;
    return () => {
      if (password) password.value = "";
      setSubmitting(false);
      setAlert(null);
    };
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const form = new FormData(e.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setSubmitting(true);
    setTouched(true);
    setAlert(null);
    try {
      await login(username, password);
      router.replace("/admin");
    } catch (error) {
      setAlert(alertFor(error));
      setSubmitting(false);
      if (error instanceof ApiError && error.code === "INVALID_CREDENTIALS" && passwordRef.current) {
        passwordRef.current.value = "";
        passwordRef.current.focus();
      }
    }
  }

  return (
    <div className="w-full tablet:max-w-[440px]">
      <div className="overflow-hidden rounded-lg border border-subtle bg-section shadow-dialog">
        <div className="relative flex items-center justify-center border-b border-subtle px-4 py-3">
          <div className="absolute left-4 flex items-center gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-icon-muted/50" />
            <span className="size-2.5 rounded-full bg-icon-muted/50" />
            <span className="size-2.5 rounded-full bg-icon-muted/50" />
          </div>
          <span className="text-caption text-muted">zsh — admin</span>
        </div>

        <div className="p-6 tablet:p-8">
          <p className="text-caption text-muted">$ ssh admin@arykurnia</p>
          <h1 className="mt-2 text-heading tablet:text-display">Admin Login</h1>
          <p className="mt-2 text-body-sm text-muted">Sign in to manage portfolio content.</p>

          {shownAlert && <Alert message={shownAlert} className="mt-6" />}

          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5" noValidate={false}>
            <Input
              label="Username"
              showLabel
              placeholder="Enter username"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={50}
              required
              autoFocus
              disabled={submitting}
            />
            <Input
              ref={passwordRef}
              label="Password"
              showLabel
              placeholder="Enter password"
              name="password"
              type="password"
              autoComplete="current-password"
              maxLength={128}
              required
              showVisibility
              disabled={submitting}
            />
            <Button
              type="submit"
              variant="filled"
              loading={submitting}
              icon={<ArrowRightIcon />}
              className="mt-2 w-full"
            >
              {submitting ? "Logging in…" : "Log in"}
            </Button>
          </form>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <BackLink />
      </div>
    </div>
  );
}
