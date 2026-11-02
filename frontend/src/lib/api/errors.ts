import type { ApiErrorBody } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** First message for a field, for inline form errors. */
  field(name: string): string | undefined {
    return this.errors[name]?.[0];
  }

  static async fromResponse(res: Response): Promise<ApiError> {
    let body: ApiErrorBody = {};
    try {
      body = (await res.json()) as ApiErrorBody;
    } catch {
      // non-JSON error body
    }
    const fallback =
      res.status === 429
        ? "Trop de tentatives. Merci de patienter un instant."
        : res.status >= 500
          ? "Une erreur est survenue. Merci de réessayer."
          : "La requête n’a pas pu aboutir.";
    return new ApiError(body.message ?? fallback, res.status, body.errors ?? {});
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Une erreur est survenue. Merci de réessayer.";
}
