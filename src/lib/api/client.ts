import type { Artwork, ArtworkPage } from "@/lib/data/types";
import type { ListQuery } from "@/lib/data/query";

/** Error raised for any non-2xx response, carrying what the UI and the retry policy need. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    /** Seconds from the Retry-After header, when the API sends one. */
    readonly retryAfter?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type TokenSource = {
  getToken: () => Promise<string>;
  /** Drops the cached token so the next call fetches a new one. */
  invalidate: () => void;
};

async function toApiError(res: Response) {
  const body = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
  const retryAfter = Number(res.headers.get("Retry-After")) || undefined;
  return new ApiError(res.status, body?.error?.code ?? "http_error", body?.error?.message ?? res.statusText, retryAfter);
}

/**
 * Typed client for the REST API. Adds the bearer token, and on a 401 refreshes
 * the token once and repeats the request before giving up.
 */
export function createApiClient(tokens: TokenSource, fetchImpl: typeof fetch = fetch) {
  async function request<T>(path: string, signal?: AbortSignal, isRetry = false): Promise<T> {
    const token = await tokens.getToken();
    const res = await fetchImpl(path, { headers: { Authorization: `Bearer ${token}` }, signal });

    if (res.status === 401 && !isRetry) {
      tokens.invalidate();
      return request<T>(path, signal, true);
    }
    if (!res.ok) throw await toApiError(res);
    return (await res.json()) as T;
  }

  return {
    listArtworks(query: ListQuery, signal?: AbortSignal) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== "") params.set(key, String(value));
      }
      return request<ArtworkPage>(`/api/artworks?${params}`, signal);
    },
    getArtwork(id: string, signal?: AbortSignal) {
      return request<Artwork>(`/api/artworks/${encodeURIComponent(id)}`, signal);
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** In-memory token cache for the browser session. Refreshes a minute before expiry. */
export function createTokenSource(fetchImpl: typeof fetch = fetch): TokenSource {
  let cached: { token: string; expiresAt: number } | null = null;
  let pending: Promise<string> | null = null;

  return {
    async getToken() {
      if (cached && cached.expiresAt - 60_000 > Date.now()) return cached.token;
      // Share one in-flight request between parallel queries.
      pending ??= fetchImpl("/api/auth/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ client: "web" }),
      })
        .then(async (res) => {
          if (!res.ok) throw await toApiError(res);
          const data = (await res.json()) as { access_token: string; expires_in: number };
          cached = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
          return data.access_token;
        })
        .finally(() => {
          pending = null;
        });
      return pending;
    },
    invalidate() {
      cached = null;
    },
  };
}

/** Retry policy for TanStack Query: retry rate limits and server errors, never other 4xx. */
export function shouldRetry(failureCount: number, error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 429) return failureCount < 3;
    if (error.status < 500) return false;
  }
  return failureCount < 2;
}

export function retryDelay(attempt: number, error: unknown) {
  if (error instanceof ApiError && error.retryAfter) return error.retryAfter * 1000;
  return Math.min(1000 * 2 ** attempt, 8000);
}
