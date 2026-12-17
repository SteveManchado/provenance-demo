import { guard, jsonError } from "@/lib/server/api";
import { getArtwork } from "@/lib/data/query";

export async function GET(request: Request, ctx: RouteContext<"/api/artworks/[id]">) {
  const blocked = await guard(request);
  if (blocked) return blocked;

  const { id } = await ctx.params;
  const artwork = getArtwork(id);
  if (!artwork) return jsonError(404, "not_found", `Artwork ${id} does not exist.`);

  return Response.json(artwork, { headers: { "Cache-Control": "private, max-age=30", Vary: "Authorization" } });
}
