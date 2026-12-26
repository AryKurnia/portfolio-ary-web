"use client";

import { adminFetch, adminJson } from "./admin";
import { toApiError } from "./errors";
import type {
  AnalyticsRange,
  AnalyticsSummary,
  ProjectRepoInfo,
  ProjectTeam,
  Schemas,
} from "./types";

export type { AnalyticsRange, AnalyticsSummary, ProjectRepoInfo, ProjectTeam };

/** Resource admin (data lengkap termasuk draf). Semua PATCH parsial: hanya field yang berubah. */
export type AdminProfile = Schemas["Profile"];
export type ProfileInput = Schemas["ProfileUpdateInput"];
export type SkillCategory = Schemas["SkillCategory"];
export type Skill = Schemas["Skill"];
export type Project = Schemas["Project"];
export type Organization = Schemas["Organization"];
export type Position = Schemas["Position"];
export type OrganizationGroup = Schemas["OrganizationGroup"];
export type PositionType = Schemas["PositionType"];
export type SocialLink = Schemas["SocialLink"];
export type SocialPlatform = Schemas["SocialPlatform"];
export type Certificate = Schemas["Certificate"];
export type UploadedImage = Schemas["Image"];
export type UploadKind = "project_image" | "skill_logo" | "profile_photo" | "certificate_file";

/*
 * Input tulis. Tipe hasil generator untuk `allOf` + `minProperties` terlalu ketat untuk dipakai,
 * jadi ditulis ulang sesuai openapi.yaml (PATCH = Partial).
 */
export type SkillInput = {
  category_id: number | null;
  name: string;
  logo_id: number | null;
  is_published: boolean;
};
export type ProjectInput = {
  title: string;
  description: string;
  image_id: number | null;
  image_ids?: number[];
  role: string | null;
  team: ProjectTeam | null;
  tech_stack: string[];
  link_url: string | null;
  repo_url: string | null;
  show_button: boolean;
  is_published: boolean;
};
export type SocialLinkInput = { platform: SocialPlatform; url: string; label: string | null; is_published: boolean };
export type PositionInput = {
  title: string;
  type: PositionType;
  event_name: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
};
export type CertificateInput = {
  name: string;
  issuer: string;
  issued_at: string;
  expires_at: string | null;
  credential_id: string | null;
  credential_url: string | null;
  file_id: number | null;
  is_published: boolean;
};
export type PositionCreateInput = PositionInput &
  ({ organization_id: number } | { organization_name: string; group: OrganizationGroup });

const json = (body: unknown): RequestInit => ({ body: JSON.stringify(body) });
const data = async <T>(p: Promise<{ data: T }>) => (await p).data;

export const keys = {
  profile: ["admin", "profile"] as const,
  categories: ["admin", "skill-categories"] as const,
  skills: ["admin", "skills"] as const,
  projects: ["admin", "projects"] as const,
  organizations: ["admin", "organizations"] as const,
  socialLinks: ["admin", "social-links"] as const,
  certificates: ["admin", "certificates"] as const,
  analytics: (range: AnalyticsRange) => ["admin", "analytics", range] as const,
};

export const api = {
  profile: {
    get: () => data(adminJson<{ data: AdminProfile }>("/admin/profile")),
    update: (input: ProfileInput) =>
      data(adminJson<{ data: AdminProfile }>("/admin/profile", { method: "PATCH", ...json(input) })),
  },

  categories: {
    list: () => data(adminJson<{ data: SkillCategory[] }>("/admin/skill-categories")),
    create: (name: string) =>
      data(adminJson<{ data: SkillCategory }>("/admin/skill-categories", { method: "POST", ...json({ name }) })),
    update: (id: number, name: string) =>
      data(adminJson<{ data: SkillCategory }>(`/admin/skill-categories/${id}`, { method: "PATCH", ...json({ name }) })),
    remove: (id: number) => adminJson<void>(`/admin/skill-categories/${id}`, { method: "DELETE" }),
    reorder: (ids: number[]) =>
      adminJson<void>("/admin/skill-categories/reorder", { method: "PATCH", ...json({ ids }) }),
  },

  skills: {
    list: () => data(adminJson<{ data: Skill[] }>("/admin/skills")),
    create: (input: SkillInput) =>
      data(adminJson<{ data: Skill }>("/admin/skills", { method: "POST", ...json(input) })),
    update: (id: number, input: Partial<SkillInput>) =>
      data(adminJson<{ data: Skill }>(`/admin/skills/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/skills/${id}`, { method: "DELETE" }),
    reorder: (ids: number[]) =>
      adminJson<void>("/admin/skills/reorder", { method: "PATCH", ...json({ ids }) }),
  },

  projects: {
    /** Semua project (limit maks 50 per halaman) — reorder butuh daftar lengkap. */
    async list(type: "all" | "open-source" = "all"): Promise<Project[]> {
      const all: Project[] = [];
      const filter = type === "open-source" ? "&type=open-source" : "";
      for (let page = 1; ; page++) {
        const res = await adminJson<{ data: Project[]; meta: Schemas["PaginationMeta"] }>(
          `/admin/projects?page=${page}&limit=50${filter}`,
        );
        all.push(...res.data);
        if (all.length >= res.meta.total || res.data.length === 0) return all;
      }
    },
    create: (input: ProjectInput) =>
      data(adminJson<{ data: Project }>("/admin/projects", { method: "POST", ...json(input) })),
    update: (id: number, input: Partial<ProjectInput>) =>
      data(adminJson<{ data: Project }>(`/admin/projects/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/projects/${id}`, { method: "DELETE" }),
    reorder: (ids: number[]) => adminJson<void>("/admin/projects/reorder", { method: "PATCH", ...json({ ids }) }),
  },

  organizations: {
    list: () => data(adminJson<{ data: Organization[] }>("/admin/organizations")),
    update: (id: number, input: { name?: string; location?: string | null }) =>
      data(adminJson<{ data: Organization }>(`/admin/organizations/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/organizations/${id}`, { method: "DELETE" }),
    reorderPositions: (id: number, ids: number[]) =>
      adminJson<void>(`/admin/organizations/${id}/positions/reorder`, { method: "PATCH", ...json({ ids }) }),
  },

  positions: {
    create: (input: PositionCreateInput) =>
      data(adminJson<{ data: Position }>("/admin/positions", { method: "POST", ...json(input) })),
    update: (id: number, input: Partial<PositionInput>) =>
      data(adminJson<{ data: Position }>(`/admin/positions/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/positions/${id}`, { method: "DELETE" }),
  },

  socialLinks: {
    list: () => data(adminJson<{ data: SocialLink[] }>("/admin/social-links")),
    create: (input: SocialLinkInput) =>
      data(adminJson<{ data: SocialLink }>("/admin/social-links", { method: "POST", ...json(input) })),
    update: (id: number, input: Partial<SocialLinkInput>) =>
      data(adminJson<{ data: SocialLink }>(`/admin/social-links/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/social-links/${id}`, { method: "DELETE" }),
    reorder: (ids: number[]) =>
      adminJson<void>("/admin/social-links/reorder", { method: "PATCH", ...json({ ids }) }),
  },

  certificates: {
    list: () => data(adminJson<{ data: Certificate[] }>("/admin/certificates")),
    create: (input: CertificateInput) =>
      data(adminJson<{ data: Certificate }>("/admin/certificates", { method: "POST", ...json(input) })),
    update: (id: number, input: Partial<CertificateInput>) =>
      data(adminJson<{ data: Certificate }>(`/admin/certificates/${id}`, { method: "PATCH", ...json(input) })),
    remove: (id: number) => adminJson<void>(`/admin/certificates/${id}`, { method: "DELETE" }),
    reorder: (ids: number[]) =>
      adminJson<void>("/admin/certificates/reorder", { method: "PATCH", ...json({ ids }) }),
  },

  analytics: {
    get: (range: AnalyticsRange = "30d") =>
      data(adminJson<{ data: AnalyticsSummary }>(`/admin/analytics?range=${range}`)),
  },

  /** Upload langkah 1: `POST /admin/uploads?kind=…` (multipart, field `file`). */
  async upload(kind: UploadKind, file: File): Promise<UploadedImage> {
    const form = new FormData();
    form.append("file", file);
    const res = await adminFetch(`/admin/uploads?kind=${kind}`, { method: "POST", body: form });
    if (!res.ok) throw await toApiError(res);
    return ((await res.json()) as { data: UploadedImage }).data;
  },
};

/**
 * Minta Next.js memperbarui cache halaman portofolio publik (tag `portfolio`) setelah
 * admin menyimpan. Route handler memverifikasi access token ke API dulu.
 * Gagal → diabaikan; halaman tetap diperbarui sendiri dalam ±60 dtk.
 */
export async function revalidatePortfolio(token: string | null) {
  if (!token) return;
  try {
    await fetch("/admin/revalidate", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
  } catch {}
}

