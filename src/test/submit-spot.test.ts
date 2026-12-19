import { afterEach, describe, expect, it } from "vitest";
import { GET, POST } from "../../api/submit-spot";

const ENV_KEYS = [
  "SUPABASE_URL",
  "VITE_SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "VITE_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "TURNSTILE_SECRET_KEY",
] as const;

const saved = Object.fromEntries(ENV_KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

function clearBackendEnv() {
  for (const key of ENV_KEYS) delete process.env[key];
}

describe("submit-spot function", () => {
  it("answers GET with 405", async () => {
    const response = GET();
    expect(response.status).toBe(405);
    expect(await response.json()).toEqual({ error: "method" });
  });

  it("returns backend_not_configured when Supabase is missing", async () => {
    clearBackendEnv();
    const response = await POST(new Request("https://soulride.mk/api/submit-spot", { method: "POST" }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "backend_not_configured" });
  });

  it("returns turnstile_not_configured when only the Turnstile secret is missing", async () => {
    clearBackendEnv();
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_ANON_KEY = "anon";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
    const response = await POST(new Request("https://soulride.mk/api/submit-spot", { method: "POST" }));
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "turnstile_not_configured" });
  });
});
