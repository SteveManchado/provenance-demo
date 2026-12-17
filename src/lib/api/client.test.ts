/** @jest-environment node */
import { ApiError, createApiClient, retryDelay, shouldRetry } from "./client";

const json = (status: number, body: unknown, headers?: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

describe("retry policy", () => {
  it("never retries client errors other than 429", () => {
    expect(shouldRetry(0, new ApiError(404, "not_found", ""))).toBe(false);
    expect(shouldRetry(0, new ApiError(401, "token_invalid", ""))).toBe(false);
  });

  it("retries rate limits and server errors a bounded number of times", () => {
    expect(shouldRetry(0, new ApiError(429, "rate_limited", ""))).toBe(true);
    expect(shouldRetry(3, new ApiError(429, "rate_limited", ""))).toBe(false);
    expect(shouldRetry(1, new ApiError(503, "unavailable", ""))).toBe(true);
    expect(shouldRetry(2, new ApiError(503, "unavailable", ""))).toBe(false);
  });

  it("waits for Retry-After when the API sends it", () => {
    expect(retryDelay(0, new ApiError(429, "rate_limited", "", 4))).toBe(4000);
    expect(retryDelay(2, new Error("network"))).toBe(4000);
  });
});

describe("api client", () => {
  it("sends the bearer token and builds the query string", async () => {
    const fetchMock = jest.fn().mockResolvedValue(json(200, { items: [], nextCursor: null, total: 0 }));
    const api = createApiClient({ getToken: async () => "t1", invalidate: jest.fn() }, fetchMock);

    await api.listArtworks({ q: "harbour", medium: "Print", cursor: 24 });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/artworks?q=harbour&medium=Print&cursor=24");
    expect(init.headers.Authorization).toBe("Bearer t1");
  });

  it("refreshes the token once after a 401", async () => {
    const tokens = ["old", "new"];
    const source = { getToken: jest.fn(async () => tokens[0]), invalidate: jest.fn(() => tokens.shift()) };
    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce(json(401, { error: { code: "token_expired", message: "expired" } }))
      .mockResolvedValueOnce(json(200, { id: "aw-0001" }));

    const result = await createApiClient(source, fetchMock).getArtwork("aw-0001");

    expect(result).toEqual({ id: "aw-0001" });
    expect(source.invalidate).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[1][1].headers.Authorization).toBe("Bearer new");
  });

  it("turns error responses into ApiError with Retry-After", async () => {
    const fetchMock = jest.fn().mockResolvedValue(json(429, { error: { code: "rate_limited", message: "slow down" } }, { "Retry-After": "3" }));
    const api = createApiClient({ getToken: async () => "t", invalidate: jest.fn() }, fetchMock);

    await expect(api.getArtwork("aw-0001")).rejects.toMatchObject({ status: 429, code: "rate_limited", retryAfter: 3 });
  });
});
