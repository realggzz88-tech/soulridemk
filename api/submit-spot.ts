/**
 * Verifies Cloudflare Turnstile, then stores a spot submission.
 * The database function enforces protected-area rejection and the daily caps.
 * Secrets stay on the server. The browser only sends the public site key token.
 *
 * Vercel runs this as a Web API function. A default export that returns a
 * Response is ignored, so the methods are named exports.
 */

interface Body {
  turnstileToken?: string;
  name?: string;
  category?: string;
  subcategories?: string[];
  seasons?: string[];
  story?: string;
  storyLang?: string;
  altMk?: string;
  altEn?: string;
  lat?: number;
  lng?: number;
}

function json(status: number, payload: Record<string, unknown>) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function GET(): Response {
  return json(405, { error: "method" });
}

export async function POST(request: Request): Promise<Response> {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (!url || !anon || !service) return json(503, { error: "backend_not_configured" });
  if (!turnstileSecret) return json(503, { error: "turnstile_not_configured" });

  const header = request.headers.get("authorization") || "";
  const jwt = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!jwt) return json(401, { error: "sign_in" });

  const userResponse = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anon, authorization: `Bearer ${jwt}` },
  });
  if (!userResponse.ok) return json(401, { error: "sign_in" });
  const user = (await userResponse.json()) as { id?: string; created_at?: string };
  if (!user.id) return json(401, { error: "sign_in" });

  const body = (await request.json()) as Body;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  const token = body.turnstileToken || "";
  const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret: turnstileSecret, response: token, remoteip: ip }),
  });
  const verdict = (await verify.json()) as { success?: boolean };
  if (!verdict.success) return json(403, { error: "turnstile" });

  const trusted = user.created_at
    ? Date.now() - Date.parse(user.created_at) > 30 * 24 * 60 * 60 * 1000
    : false;
  const ipHash = ip ? await sha256(ip) : "";

  const rpc = await fetch(`${url}/rest/v1/rpc/create_spot_submission`, {
    method: "POST",
    headers: {
      apikey: service,
      authorization: `Bearer ${service}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      p_user_id: user.id,
      p_ip_hash: ipHash,
      p_name: body.name,
      p_category: body.category,
      p_subcategories: body.subcategories ?? [],
      p_seasons: body.seasons ?? [],
      p_story: body.story,
      p_story_lang: body.storyLang,
      p_alt_mk: body.altMk,
      p_alt_en: body.altEn,
      p_lat: body.lat,
      p_lng: body.lng,
      p_trusted: trusted,
    }),
  });
  if (!rpc.ok) {
    const detail = await rpc.text();
    if (detail.includes("protected area")) return json(422, { error: "protected_area" });
    if (detail.includes("rate limit")) return json(429, { error: "rate_limit" });
    return json(400, { error: "rejected" });
  }
  const id = (await rpc.json()) as string;
  return json(200, { id, status: "pending" });
}

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
