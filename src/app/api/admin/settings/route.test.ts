import { describe, it, expect, beforeAll, vi } from "vitest";
import { GET, PATCH } from "./route";

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ get: vi.fn().mockReturnValue(undefined) }),
}));
beforeAll(() => {
  if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "test-secret-32-bytes-minimum-len!";
});

describe("GET/PATCH /api/admin/settings — non-DB guards", () => {
  it("GET returns 401 when no session cookie is set", async () => {
    const res = await GET();
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("PATCH returns 401 when no session cookie is set", async () => {
    const req = new Request("http://localhost:3000/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contactEmail: "x@it-guru.co.za" }),
    });
    const res = await PATCH(req as any);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  // requireAdmin() fires before any body parse, so an unauthenticated bad-domain
  // from-address is still a 401 (guard-before-validation, matching convention).
  it("PATCH rejects with 401 before validating a bad from-address when unauthenticated", async () => {
    const req = new Request("http://localhost:3000/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromEmail: "hacker@evil.com" }),
    });
    const res = await PATCH(req as any);
    expect(res.status).toBe(401);
  });
});

const describeIfDb = process.env.NETLIFY_DB_URL ? describe : describe.skip;
describeIfDb("settings PATCH — DB tests (require authenticated session)", () => {
  it.todo("PATCH persists a subset of sections via upsert and GET reflects them");
  it.todo("PATCH a from-address on another domain returns 422 with fieldErrors");
});
