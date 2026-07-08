import { describe, it, expect, beforeAll, beforeEach, vi } from "vitest";
import { requireAdmin } from "@/lib/auth";
import { POST, DELETE } from "./route";

// Mock the auth guard so we can drive both the unauthenticated (401) path and an
// authenticated bad-input (422) path without a real session cookie / DB. The DB
// module is never reached on the 422 path (validation fails first), but we stub
// it so an accidental reach can't hit a real connection.
vi.mock("@/lib/auth", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/lib/db/index", () => ({ db: {} }));

beforeAll(() => {
  if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "test-secret-32-bytes-minimum-len!";
});
beforeEach(() => {
  vi.mocked(requireAdmin).mockReset();
});

describe("POST/DELETE /api/admin/settings/logo — guards", () => {
  it("POST returns 401 when unauthenticated", async () => {
    vi.mocked(requireAdmin).mockResolvedValue(null as any);
    const req = new Request("http://localhost:3000/api/admin/settings/logo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataUri: "data:image/png;base64,AAAA" }),
    });
    const res = await POST(req as any);
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Unauthorized");
  });

  it("DELETE returns 401 when unauthenticated", async () => {
    vi.mocked(requireAdmin).mockResolvedValue(null as any);
    const res = await DELETE();
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe("Unauthorized");
  });

  it("POST returns 422 with fieldErrors for a non-image data URI", async () => {
    vi.mocked(requireAdmin).mockResolvedValue({ sub: "admin" } as any);
    const req = new Request("http://localhost:3000/api/admin/settings/logo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataUri: "data:text/plain;base64,AAAA" }),
    });
    const res = await POST(req as any);
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.fields.dataUri).toBeTruthy();
  });
});
