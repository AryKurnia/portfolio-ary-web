import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SERVER_API_URL } from "./config";
import { toApiError } from "./errors";
import type { PaginationMeta, Portfolio, PublicProject } from "./types";

/**
 * Data publik untuk Server Components (SSR/ISR).
 * Server memperbarui cache tiap 60 dtk (sama dengan `max-age=60` API). `stale` 300 dtk
 * adalah batas minimum agar data boleh masuk App Shell (navigasi instan). Tag `portfolio`
 * disiapkan untuk revalidasi on-demand setelah admin menyimpan (milestone M7).
 */
async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${SERVER_API_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as T;
}

export async function getPortfolio(): Promise<Portfolio> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 86_400 });
  cacheTag("portfolio");
  const { data } = await getJson<{ data: Portfolio }>("/portfolio");
  return data;
}

export const PROJECTS_PER_PAGE = 12;

export type ProjectFilterType = "all" | "open-source";

export async function getProjects(
  page: number,
  type: ProjectFilterType = "all",
): Promise<{ data: PublicProject[]; meta: PaginationMeta }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 86_400 });
  cacheTag("portfolio", "projects");
  const filter = type === "open-source" ? "&type=open-source" : "";
  return getJson(`/projects?page=${page}&limit=${PROJECTS_PER_PAGE}${filter}`);
}

export async function getProjectById(id: number): Promise<PublicProject | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 86_400 });
  cacheTag("portfolio", "projects");
  const res = await fetch(`${SERVER_API_URL}/projects/${id}`, {
    headers: { Accept: "application/json" },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw await toApiError(res);
  return ((await res.json()) as { data: PublicProject }).data;
}
