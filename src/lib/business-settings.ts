import { z } from "zod";
import { db } from "@/lib/db/index";
import { siteSettings } from "@/lib/db/schema";

/**
 * Business Settings — the single typed read layer for every owner-editable
 * business detail (Phase 8.6). Values resolve DB (`site_settings`) -> env ->
 * hardcoded default, so an empty/absent DB row keeps the exact current
 * behaviour and nothing breaks at handover.
 *
 * There is NO module-level caching of resolved DB values here: getBusinessSettings()
 * reads the one small indexed `site_settings` table per call. A stale
 * module-scope cache after an owner edit is a real UX bug (called out in the
 * phase CONTEXT), so correctness wins over a micro-optimisation.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BankOption {
  accountName: string;
  bank: string;
  accountNumber: string;
  branchCode: string;
}

export interface BusinessIdentity {
  companyName: string;
  addressLines: string[];
  email: string;
  phone: string;
  website: string;
}

export interface BusinessSettings {
  bankOptions: BankOption[];
  identity: BusinessIdentity;
  fromEmail: string;
  reminderRecipientEmail: string;
  bccCopyAddress: string;
  contactEmail: string;
  enquiryStaleDays: number;
  invoiceOverdueReminderDays: number;
  invoiceNotes: string;
  invoiceThanksLine: string;
  quotationValidityLine: string;
  quotationTermsLine: string;
  quotationThanksLine: string;
  hostingSetupFeeNote: string;
  logoDataUri: string;
}

// ---------------------------------------------------------------------------
// site_settings keys (allow-list — the write route reuses these)
// ---------------------------------------------------------------------------

export const SETTINGS_KEYS = {
  bankOptions: "bank_options",
  businessIdentity: "business_identity",
  fromEmail: "from_email",
  reminderRecipientEmail: "reminder_recipient_email",
  bccCopyAddress: "bcc_copy_address",
  contactEmail: "contact_email",
  enquiryStaleDays: "enquiry_stale_days",
  invoiceOverdueReminderDays: "invoice_overdue_reminder_days",
  invoiceNotes: "invoice_notes",
  invoiceThanksLine: "invoice_thanks_line",
  quotationValidityLine: "quotation_validity_line",
  quotationTermsLine: "quotation_terms_line",
  quotationThanksLine: "quotation_thanks_line",
  hostingSetupFeeNote: "hosting_setup_fee_note",
  logoDataUri: "logo_data_uri",
} as const;

// ---------------------------------------------------------------------------
// Hardcoded defaults — MUST match the current live constants byte-for-byte so
// an empty DB resolves to exactly today's behaviour.
// ---------------------------------------------------------------------------

const DEFAULT_BANK_OPTIONS: BankOption[] = [
  {
    accountName: "A.P Isaacs",
    bank: "Discovery Bank",
    accountNumber: "124 194 760 24",
    branchCode: "679 000",
  },
  {
    accountName: "A.P Isaacs",
    bank: "First National Bank",
    accountNumber: "628 048 039 81",
    branchCode: "250 655",
  },
];

const DEFAULT_IDENTITY: BusinessIdentity = {
  companyName: "IT-Guru Online",
  addressLines: ["Kuils River, Western Cape, South Africa"],
  email: "info@it-guru.co.za",
  phone: "+27 72 962 7608",
  website: "it-guru.co.za",
};

export const DEFAULTS = {
  bankOptions: DEFAULT_BANK_OPTIONS,
  identity: DEFAULT_IDENTITY,
  // From/reminder/bcc keep env as the middle precedence tier (existing behaviour).
  fromEmail: process.env.RESEND_FROM_EMAIL ?? "IT-Guru Online <info@it-guru.co.za>",
  reminderRecipientEmail: process.env.ADMIN_REMINDER_EMAIL ?? "ambrose@it-guru.co.za",
  bccCopyAddress: process.env.EMAIL_BCC_COPY ?? "info@it-guru.co.za",
  // CRITICAL — Plan 04 replaces the live `parseInt(... ?? "7")` / `?? "1"` reads
  // with these; they MUST stay 7 / 1 / info@ or the reminder cadence silently drifts.
  contactEmail: "info@it-guru.co.za",
  enquiryStaleDays: 7,
  invoiceOverdueReminderDays: 1,
  invoiceNotes: "",
  invoiceThanksLine: "Thank you for your business.",
  quotationValidityLine:
    "This quotation is valid until {validUntil}. All prices are in South African Rand (ZAR).",
  quotationTermsLine:
    "This is a quotation, not a tax invoice — an invoice will be issued on acceptance.",
  quotationThanksLine: "Thank you for the opportunity.",
  hostingSetupFeeNote:
    "New hosting accounts include a once-off R395 cPanel account setup, configuration, and migration-assistance fee.",
  logoDataUri: "",
} as const;

// ---------------------------------------------------------------------------
// Zod schemas — reused by the Settings write route for save-time validation.
// ---------------------------------------------------------------------------

export const bankOptionsSchema = z
  .array(
    z.object({
      accountName: z.string().min(1).max(120),
      bank: z.string().min(1).max(120),
      accountNumber: z.string().min(1).max(60),
      branchCode: z.string().min(1).max(30),
    })
  )
  .min(1)
  .max(10);

export const identitySchema = z.object({
  companyName: z.string().min(1).max(120),
  addressLines: z.array(z.string().max(160)).min(1).max(5),
  email: z.string().email(),
  phone: z.string().min(1).max(40),
  website: z.string().min(1).max(120),
});

export const fromEmailSchema = z
  .string()
  .min(3)
  .max(160)
  .refine(
    (v) => {
      const m = v.match(/<([^>]+)>/);
      const addr = (m ? m[1] : v).trim().toLowerCase();
      return addr.endsWith("@it-guru.co.za");
    },
    { message: "From-address must be on the it-guru.co.za domain." }
  );

export const logoSchema = z
  .string()
  .refine((v) => /^data:image\/(png|jpeg);base64,/.test(v), {
    message: "Logo must be a PNG or JPEG data URI.",
  })
  .refine(
    (v) => {
      const b64 = v.split(",")[1] ?? "";
      return Math.floor((b64.length * 3) / 4) <= 400 * 1024;
    },
    { message: "Logo must be 400 KB or smaller." }
  );

/** Document-text fields (SET-03) — all optional, bounded. */
export const documentTextSchema = z.object({
  invoice_notes: z.string().max(1000).optional(),
  invoice_thanks_line: z.string().max(300).optional(),
  quotation_validity_line: z.string().max(500).optional(),
  quotation_terms_line: z.string().max(500).optional(),
  quotation_thanks_line: z.string().max(300).optional(),
  hosting_setup_fee_note: z.string().max(500).optional(),
});

/**
 * Notification/automation fields (SET-04) — mirrors the bounds of the existing
 * PATCH schema in src/app/api/admin/pricing/settings/route.ts for the shared
 * contact_email / enquiry_stale_days / invoice_overdue_reminder_days keys, plus
 * the newly-editable reminder-recipient and BCC-copy addresses.
 */
export const notificationsSchema = z.object({
  contact_email: z.string().email().optional(),
  reminder_recipient_email: z.string().email().optional(),
  bcc_copy_address: z.string().max(160).optional(),
  enquiry_stale_days: z.coerce.number().int().min(1).max(365).optional(),
  invoice_overdue_reminder_days: z.coerce.number().int().min(1).max(365).optional(),
});

// ---------------------------------------------------------------------------
// Read helper
// ---------------------------------------------------------------------------

/**
 * Resolves every owner-editable business detail from `site_settings` with
 * DB -> env -> hardcoded-default precedence. Malformed JSON or schema failures
 * fall back to the default (logged via console.warn, never thrown).
 */
export async function getBusinessSettings(): Promise<BusinessSettings> {
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.key, r.value]));

  /** Returns a trimmed non-empty value, or undefined (so empty falls through). */
  const raw = (key: string): string | undefined => map.get(key)?.trim() || undefined;

  const num = (key: string, fallback: number): number => {
    const v = raw(key);
    if (v === undefined) return fallback;
    const n = parseInt(v, 10);
    return Number.isNaN(n) ? fallback : n;
  };

  const str = (key: string, fallback: string): string => raw(key) ?? fallback;

  // bank_options — parse JSON, validate, else default.
  let bankOptions: BankOption[] = DEFAULTS.bankOptions;
  const bankRaw = raw(SETTINGS_KEYS.bankOptions);
  if (bankRaw !== undefined) {
    try {
      const parsed = bankOptionsSchema.safeParse(JSON.parse(bankRaw));
      if (parsed.success) bankOptions = parsed.data;
      else console.warn("[business-settings] invalid bank_options — using default");
    } catch {
      console.warn("[business-settings] malformed bank_options JSON — using default");
    }
  }

  // business_identity — parse JSON, validate, else default.
  let identity: BusinessIdentity = DEFAULTS.identity;
  const identityRaw = raw(SETTINGS_KEYS.businessIdentity);
  if (identityRaw !== undefined) {
    try {
      const parsed = identitySchema.safeParse(JSON.parse(identityRaw));
      if (parsed.success) identity = parsed.data;
      else console.warn("[business-settings] invalid business_identity — using default");
    } catch {
      console.warn("[business-settings] malformed business_identity JSON — using default");
    }
  }

  return {
    bankOptions,
    identity,
    fromEmail: str(SETTINGS_KEYS.fromEmail, DEFAULTS.fromEmail),
    reminderRecipientEmail: str(
      SETTINGS_KEYS.reminderRecipientEmail,
      DEFAULTS.reminderRecipientEmail
    ),
    bccCopyAddress: str(SETTINGS_KEYS.bccCopyAddress, DEFAULTS.bccCopyAddress),
    contactEmail: str(SETTINGS_KEYS.contactEmail, DEFAULTS.contactEmail),
    enquiryStaleDays: num(SETTINGS_KEYS.enquiryStaleDays, DEFAULTS.enquiryStaleDays),
    invoiceOverdueReminderDays: num(
      SETTINGS_KEYS.invoiceOverdueReminderDays,
      DEFAULTS.invoiceOverdueReminderDays
    ),
    invoiceNotes: str(SETTINGS_KEYS.invoiceNotes, DEFAULTS.invoiceNotes),
    invoiceThanksLine: str(SETTINGS_KEYS.invoiceThanksLine, DEFAULTS.invoiceThanksLine),
    quotationValidityLine: str(
      SETTINGS_KEYS.quotationValidityLine,
      DEFAULTS.quotationValidityLine
    ),
    quotationTermsLine: str(SETTINGS_KEYS.quotationTermsLine, DEFAULTS.quotationTermsLine),
    quotationThanksLine: str(
      SETTINGS_KEYS.quotationThanksLine,
      DEFAULTS.quotationThanksLine
    ),
    hostingSetupFeeNote: str(
      SETTINGS_KEYS.hostingSetupFeeNote,
      DEFAULTS.hostingSetupFeeNote
    ),
    logoDataUri: str(SETTINGS_KEYS.logoDataUri, DEFAULTS.logoDataUri),
  };
}
