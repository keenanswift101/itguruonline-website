import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db/index";
import { siteSettings } from "@/lib/db/schema";
import {
  SETTINGS_KEYS,
  getBusinessSettings,
  bankOptionsSchema,
  identitySchema,
  fromEmailSchema,
} from "@/lib/business-settings";

export const dynamic = "force-dynamic";

/**
 * Owner-facing Settings write endpoint (Phase 8.6). Supersedes the historical
 * (now-removed) PATCH /api/admin/pricing/settings — it persists every non-logo
 * business detail to the `site_settings` KV table, reusing the zod schemas from
 * plan 01.
 *
 * NEW keys (bank_options, business_identity, from_email, reminder_recipient_email,
 * bcc_copy_address, invoice_notes, invoice_thanks_line, quotation_* lines) may not
 * have a seeded row yet — so every write UPSERTs (onConflictDoUpdate), never a
 * blind UPDATE.
 */

// Top-level PATCH body — every section optional; at least one field required.
const PatchSchema = z
  .object({
    bankOptions: bankOptionsSchema.optional(),
    identity: identitySchema.optional(),
    fromEmail: fromEmailSchema.optional(),
    reminderRecipientEmail: z.string().email().optional(),
    bccCopyAddress: z.union([z.string().email(), z.literal("off")]).optional(),
    contactEmail: z.string().email().optional(),
    enquiryStaleDays: z.coerce.number().int().min(1).max(365).optional(),
    invoiceOverdueReminderDays: z.coerce.number().int().min(1).max(365).optional(),
    invoiceNotes: z.string().max(1000).optional(),
    invoiceThanksLine: z.string().max(300).optional(),
    quotationValidityLine: z.string().max(500).optional(),
    quotationTermsLine: z.string().max(500).optional(),
    quotationThanksLine: z.string().max(300).optional(),
    hostingSetupFeeNote: z.string().max(500).optional(),
  })
  .refine((o) => Object.keys(o).length > 0, {
    message: "At least one field required",
  });

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json(await getBusinessSettings());
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fields: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const d = parsed.data;

  // Map each provided field to its site_settings key + serialized string value.
  // Structured values (bankOptions, identity) are JSON-stringified; numbers are
  // stringified so the KV `text` column stays uniform.
  const writes: { key: string; value: string }[] = [];
  const push = (key: string, value: string | undefined) => {
    if (value !== undefined) writes.push({ key, value });
  };

  if (d.bankOptions !== undefined)
    writes.push({ key: SETTINGS_KEYS.bankOptions, value: JSON.stringify(d.bankOptions) });
  if (d.identity !== undefined)
    writes.push({
      key: SETTINGS_KEYS.businessIdentity,
      value: JSON.stringify(d.identity),
    });
  push(SETTINGS_KEYS.fromEmail, d.fromEmail);
  push(SETTINGS_KEYS.reminderRecipientEmail, d.reminderRecipientEmail);
  push(SETTINGS_KEYS.bccCopyAddress, d.bccCopyAddress);
  push(SETTINGS_KEYS.contactEmail, d.contactEmail);
  push(
    SETTINGS_KEYS.enquiryStaleDays,
    d.enquiryStaleDays !== undefined ? String(d.enquiryStaleDays) : undefined
  );
  push(
    SETTINGS_KEYS.invoiceOverdueReminderDays,
    d.invoiceOverdueReminderDays !== undefined
      ? String(d.invoiceOverdueReminderDays)
      : undefined
  );
  push(SETTINGS_KEYS.invoiceNotes, d.invoiceNotes);
  push(SETTINGS_KEYS.invoiceThanksLine, d.invoiceThanksLine);
  push(SETTINGS_KEYS.quotationValidityLine, d.quotationValidityLine);
  push(SETTINGS_KEYS.quotationTermsLine, d.quotationTermsLine);
  push(SETTINGS_KEYS.quotationThanksLine, d.quotationThanksLine);
  push(SETTINGS_KEYS.hostingSetupFeeNote, d.hostingSetupFeeNote);

  // UPSERT each — several keys have no seeded row yet, so a blind UPDATE would no-op.
  for (const { key, value } of writes) {
    await db
      .insert(siteSettings)
      .values({ key, value })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value } });
  }

  return NextResponse.json({ ok: true });
}
