"use client";

import { API_URL } from "./config";
import { ApiError, toApiError } from "./errors";
import type { Schemas } from "./types";

/**
 * Klien admin (Panduan Integrasi §Alur auth admin):
 * - access token hanya di memori (bukan localStorage);
 * - refresh token di cookie HttpOnly → semua request `credentials: 'include'`;
 * - refresh dibagi SATU promise: dua refresh paralel = pemakaian ulang token
 *   dan backend mencabut semua sesi admin.
 */
let accessToken: string | null = null;
let refreshing: Promise<void> | null = null;

export type AdminUser = Schemas["Admin"];

export function hasAccessToken() {
  return accessToken !== null;
}

/** Access token saat ini (untuk revalidasi cache portofolio). Jangan disimpan di mana pun. */
export function currentAccessToken() {
  return accessToken;
}

async function doRefresh(): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin/auth/refresh`, { method: "POST", credentials: "include" });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Couldn't reach the server.");
  }
  if (!res.ok) {
    accessToken = null;
    throw await toApiError(res);
  }
  accessToken = ((await res.json()) as { data: Schemas["AccessToken"] }).data.access_token;
  markSession();
}

/**
 * Coba perpanjang sesi dari cookie. Gagal → ApiError UNAUTHORIZED (tampilkan Admin Login).
 * Dalam satu tab dibagi satu promise; antar-tab diserialkan dengan Web Locks agar dua tab
 * tidak pernah merotasi cookie yang sama bersamaan.
 */
export function refreshSession(): Promise<void> {
  if (!refreshing) {
    const run: Promise<void> =
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request("portfolio-admin-refresh", () => doRefresh()).then(() => undefined)
        : doRefresh();
    refreshing = run.finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

/*
 * Penanda sesi di browser (bukan token): membedakan "sesi habis" dari "belum pernah login",
 * supaya Alert "Your session has expired" hanya muncul bila memang pernah ada sesi.
 */
const HAD_SESSION = "admin-had-session";
const EXPIRED = "admin-session-expired";

function markSession() {
  try {
    localStorage.setItem(HAD_SESSION, "1");
  } catch {}
}

/** Dipanggil saat refresh gagal 401: catat "sesi habis" bila sebelumnya pernah login. */
export function noteSessionExpired() {
  try {
    if (localStorage.getItem(HAD_SESSION)) sessionStorage.setItem(EXPIRED, "1");
    localStorage.removeItem(HAD_SESSION);
  } catch {}
}

/** Apakah halaman login perlu menampilkan Alert "Your session has expired". */
export function isSessionExpiredNoted(): boolean {
  try {
    return sessionStorage.getItem(EXPIRED) === "1";
  } catch {
    return false;
  }
}

export function clearSessionExpired() {
  try {
    sessionStorage.removeItem(EXPIRED);
  } catch {}
}

export async function login(username: string, password: string): Promise<AdminUser> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Couldn't reach the server.");
  }
  if (!res.ok) throw await toApiError(res);
  const { data } = (await res.json()) as {
    data: Schemas["AccessToken"] & { admin: AdminUser };
  };
  accessToken = data.access_token;
  markSession();
  clearSessionExpired();
  return data.admin;
}

export async function logout(): Promise<void> {
  try {
    await fetch(`${API_URL}/admin/auth/logout`, { method: "POST", credentials: "include" });
  } catch {
    // tetap keluar secara lokal walau API tidak terjangkau
  } finally {
    accessToken = null;
    try {
      localStorage.removeItem(HAD_SESSION);
    } catch {}
  }
}

export async function getMe(): Promise<AdminUser> {
  return (await adminJson<{ data: AdminUser }>("/admin/auth/me")).data;
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  try {
    return await fetch(`${API_URL}${path}`, { ...init, headers, credentials: "include" });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Couldn't reach the server.");
  }
}

/** fetch untuk endpoint /admin: pasang Bearer, refresh sekali saat 401, lalu ulangi. */
export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  let res = await send(path, init);
  if (res.status === 401) {
    await refreshSession();
    res = await send(path, init);
  }
  return res;
}

/** adminFetch + parse envelope `{ data }`; error → ApiError. 204 → undefined. */
export async function adminJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await adminFetch(path, init);
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
