import { describe, it, expect, beforeAll, vi } from "vitest";
import { GET, POST } from "./route";

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ get: vi.fn().mockReturnValue(undefined) }),
}));
beforeAll(() => {
  if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "test-secret-32-bytes-minimum-len!";
});

describe("GET/POST /api/admin/pricing/addons — non-DB guards", () => {
  it("GET returns 401 when no session cookie is set", async () => {
    const res = await GET();
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("POST returns 401 when no session cookie is set", async () => {
    const req = new Request("http://localhost:3000/api/admin/pricing/addons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "X", priceRands: 50 }),
    });
    const res = await POST(req as any);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("Unauthorized");
  });

  it.todo("POST returns 422 when name is empty");
});
describe("PATCH /api/admin/pricing/addons/[id] — non-DB guards", () => {
  it.todo("returns 401 when no session cookie is set");
});

const describeIfDb = process.env.NETLIFY_DB_URL ? describe : describe.skip;
describeIfDb("addons CRUD — DB tests", () => {
  it.todo("POST creates an addon with sortOrder MAX+1 and returns 201");
  it.todo("PATCH full-object body updates all fields");
  it.todo("PATCH { isActive: false } deactivates; getAddons() excludes it");
});
