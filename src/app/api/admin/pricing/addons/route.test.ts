import { describe, it, expect, beforeAll, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({ get: vi.fn().mockReturnValue(undefined) }),
}));
beforeAll(() => {
  if (!process.env.JWT_SECRET) process.env.JWT_SECRET = "test-secret-32-bytes-minimum-len!";
});

describe("GET/POST /api/admin/pricing/addons — non-DB guards", () => {
  it.todo("GET returns 401 when no session cookie is set");
  it.todo("POST returns 401 when no session cookie is set");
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
