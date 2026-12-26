import type { components, paths } from "./schema";

/** Dibuat oleh `npm run api:types` dari frontend-handoff/docs/openapi.yaml. */
export type Schemas = components["schemas"];

export type Image = Schemas["Image"];
export type PublicProfile = Schemas["PublicProfile"];
export type PublicProject = Schemas["PublicProject"];
export type PublicSkillGroup = Schemas["PublicSkillGroup"];
export type PublicTimeline = Schemas["PublicTimeline"];
export type PublicOrganization = Schemas["PublicOrganization"];
export type PublicPosition = Schemas["PublicPosition"];
export type PublicSocialLink = Schemas["PublicSocialLink"];
export type SocialPlatform = Schemas["SocialPlatform"];
export type PublicCertificate = Schemas["PublicCertificate"];
export type PublicCertificateFile = Schemas["PublicCertificateFile"];
export type PaginationMeta = Schemas["PaginationMeta"];

export type Portfolio =
  paths["/portfolio"]["get"]["responses"]["200"]["content"]["application/json"]["data"];

/** Kode error dari API. Keputusan UI selalu dari `code`, bukan `message`. */
export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_CREDENTIALS"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "INTERNAL_ERROR"
  /** 429 dari reverse proxy (body HTML) atau jaringan gagal — tidak ada di body API. */
  | "TOO_MANY_REQUESTS"
  | "NETWORK_ERROR";

export type FieldError = { field: string; message: string };
