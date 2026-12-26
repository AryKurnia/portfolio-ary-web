import type { ApiErrorCode, FieldError } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly details: FieldError[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Ubah respons gagal menjadi ApiError. 429 datang dari reverse proxy dengan body HTML,
 * jadi ditangani dari status saja (Panduan Integrasi §Konvensi).
 */
export async function toApiError(res: Response): Promise<ApiError> {
  if (res.status === 429) {
    return new ApiError(429, "TOO_MANY_REQUESTS", "Too many attempts. Try again later.");
  }
  try {
    const body = (await res.json()) as {
      error?: { code?: ApiErrorCode; message?: string; details?: FieldError[] };
    };
    if (body.error?.code) {
      return new ApiError(
        res.status,
        body.error.code,
        body.error.message ?? res.statusText,
        body.error.details ?? [],
      );
    }
  } catch {
    // body bukan JSON
  }
  return new ApiError(res.status, "INTERNAL_ERROR", res.statusText || "Request failed");
}
