import { z } from "zod";
import { jsonError } from "@/lib/server/api";
import { issueToken, TOKEN_TTL_SECONDS } from "@/lib/server/token";

const bodySchema = z.object({ client: z.string().min(1).max(40) });

/** Issues a short-lived demo token. A real app would exchange credentials or an OAuth code here. */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(400, "bad_request", "Body must be { client: string }.");

  return Response.json(
    {
      access_token: issueToken(`demo:${parsed.data.client}:${crypto.randomUUID()}`),
      token_type: "Bearer",
      expires_in: TOKEN_TTL_SECONDS,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
