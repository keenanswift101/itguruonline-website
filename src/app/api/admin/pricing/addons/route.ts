import { NextRequest, NextResponse } from "next/server";
import { sql, asc } from "drizzle-orm";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db/index";
import { addons } from "@/lib/db/schema";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db.select().from(addons).orderBy(asc(addons.sortOrder));
  return NextResponse.json({ addons: rows });
}

const CreateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().max(2000).optional().default(""),
  priceRands: z.number().int().positive(),
  pricePeriod: z.enum(["once", "mo", "yr"]).default("once"),
});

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

  const [{ max }] = await db
    .select({ max: sql<number>`coalesce(max(${addons.sortOrder}), 0)` })
    .from(addons);

  const [created] = await db
    .insert(addons)
    .values({
      name: parsed.data.name,
      description: parsed.data.description,
      priceRands: parsed.data.priceRands,
      pricePeriod: parsed.data.pricePeriod,
      sortOrder: (max ?? 0) + 1,
      isActive: true,
    })
    .returning({ id: addons.id });

  return NextResponse.json({ id: created.id }, { status: 201 });
}
