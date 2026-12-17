import { guard, jsonError } from "@/lib/server/api";
import { listArtworks, listQuerySchema } from "@/lib/data/query";

/** GET /api/artworks?cursor=0&limit=24&q=&medium=&sort=valuation-desc */
export async function GET(request: Request) {
  const blocked = await guard(request);
  if (blocked) return blocked;

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = listQuerySchema.safeParse(params);
  if (!parsed.success) return jsonError(400, "bad_request", parsed.error.issues[0]?.message ?? "Invalid query.");

  return Response.json(listArtworks(parsed.data), {
    headers: { "Cache-Control": "private, max-age=30", Vary: "Authorization" },
  });
}
