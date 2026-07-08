import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db/index";
import { domainPrices } from "@/lib/db/schema";

const CreateSchema = z.object({
  tld: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^\.[a-z0-9.]+$/, "Must start with a dot, e.g. .co.za")
    .max(16),
  priceRands: z.number().int().positive().nullable().default(null),
});

// POST — create a new TLD price row (tld is the PK, leading-dot validated, PK collision pre-checked)
export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = CreateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const [existing] = await db
    .select({ tld: domainPrices.tld })
    .from(domainPrices)
    .where(eq(domainPrices.tld, parsed.data.tld));
  if (existing) {
    return NextResponse.json(
      { error: "Validation failed.", fields: { tld: ["That TLD already exists"] } },
      { status: 422 }
    );
  }

  await db.insert(domainPrices).values({
    tld: parsed.data.tld,
    priceRands: parsed.data.priceRands,
    isActive: true,
  });

  return NextResponse.json({ tld: parsed.data.tld }, { status: 201 });
}
