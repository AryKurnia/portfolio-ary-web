"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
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
 * Admin Login (03 · Admin Login). Tablet/desktop: kartu 440 px di tengah; mobile: selebar layar.
 * Berhasil → access token di memori, cookie refresh dipasang API → /admin.
 */
export function LoginForm() {
  const router = useRouter();
  const [alert, setAlert] = useState<string | null>(null);
  // Penanda "sesi habis" dari sessionStorage (server: false → tidak ada mismatch hidrasi).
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

  // cacheComponents menyimpan halaman ini (<Activity>) setelah login berhasil. Saat
  // disembunyikan: kosongkan password & lepas status "Logging in…", agar form siap dipakai
  // lagi setelah logout (bukan terkunci) dan password tidak tertinggal di DOM.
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
    <div className="w-full tablet:max-w-[440px] tablet:rounded-lg tablet:border tablet:border-subtle tablet:bg-section tablet:p-10">
      <h1 className="text-center text-display">Admin Login</h1>
      <form onSubmit={onSubmit} className="mt-8 flex flex-col" noValidate={false}>
        {shownAlert && <Alert message={shownAlert} className="mb-8" />}
        <div className="flex flex-col gap-4">
          <Input
            label="Username"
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
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={128}
            required
            showVisibility
            disabled={submitting}
          />
        </div>
        <Button type="submit" variant="filled" loading={submitting} className="mt-8 w-full">
          {submitting ? "Logging in…" : "Login"}
        </Button>
      </form>
      <div className="mt-8 flex justify-center">
        <BackLink />
      </div>
    </div>
  );
}
