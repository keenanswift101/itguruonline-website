import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db/index";
import { siteSettings } from "@/lib/db/schema";
import { SETTINGS_KEYS, logoSchema } from "@/lib/business-settings";

export const dynamic = "force-dynamic";

/**
 * PDF-logo upload endpoint (Phase 8.6, SET-05). The logo is stored in the
 * database as a data URI in `site_settings` under `logo_data_uri` — no new
 * infrastructure (D-07). It applies to invoice/quotation PDFs only; with no
 * upload (or after DELETE) the PDFs fall back to the bundled
 * public/FullLogo_Transparent.png (D-09).
 *
 * The payload is a few hundred KB (400 KB cap enforced by logoSchema) — well
 * within Next's route-body defaults, so no special config is needed.
 */

const PostSchema = z.object({ dataUri: logoSchema });

async function upsertLogo(value: string) {
  await db
    .insert(siteSettings)
    .values({ key: SETTINGS_KEYS.logoDataUri, value })
    .onConflictDoUpdate({ target: siteSettings.key, set: { value } });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = PostSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  await upsertLogo(parsed.data.dataUri);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Reset to "" — getBusinessSettings resolves an empty logoDataUri, so PDFs
  // fall back to the bundled logo.
  await upsertLogo("");
  return NextResponse.json({ ok: true });
}
