import { vi, describe, it, expect, beforeEach } from "vitest";

// Rows the mocked `db.select().from(siteSettings)` will resolve to. Each test
// sets this before calling getBusinessSettings().
let mockRows: Array<{ key: string; value: string }> = [];

const { mockFrom, mockSelect } = vi.hoisted(() => {
  const mockFrom = vi.fn();
  const mockSelect = vi.fn(() => ({ from: mockFrom }));
  return { mockFrom, mockSelect };
});

vi.mock("@/lib/db/index", () => ({
  db: { select: mockSelect },
}));

// siteSettings/schema import is only used for the query builder identity — a
// bare object suffices under the mocked db.
vi.mock("@/lib/db/schema", () => ({ siteSettings: {} }));

beforeEach(() => {
  mockRows = [];
  mockFrom.mockReset();
  mockFrom.mockImplementation(async () => mockRows);
  mockSelect.mockClear();
});

describe("getBusinessSettings — empty DB falls back to hardcoded defaults", () => {
  it("returns the two hardcoded Isaacs bank accounts when no bank_options row exists", async () => {
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.bankOptions).toEqual([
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
    ]);
  });

  it("returns the hardcoded IT-Guru identity when no business_identity row exists", async () => {
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.identity).toEqual({
      companyName: "IT-Guru Online",
      addressLines: ["Kuils River, Western Cape, South Africa"],
      email: "info@it-guru.co.za",
      phone: "+27 72 962 7608",
      website: "it-guru.co.za",
    });
  });

  it("resolves the CRITICAL numeric/contact defaults exactly (cadence must not drift)", async () => {
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.enquiryStaleDays).toBe(7);
    expect(s.invoiceOverdueReminderDays).toBe(1);
    expect(s.contactEmail).toBe("info@it-guru.co.za");
  });

  it("resolves the document-text and logo defaults", async () => {
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.invoiceNotes).toBe("");
    expect(s.invoiceThanksLine).toBe("Thank you for your business.");
    expect(s.quotationValidityLine).toBe(
      "This quotation is valid until {validUntil}. All prices are in South African Rand (ZAR)."
    );
    expect(s.quotationTermsLine).toBe(
      "This is a quotation, not a tax invoice — an invoice will be issued on acceptance."
    );
    expect(s.quotationThanksLine).toBe("Thank you for the opportunity.");
    expect(s.logoDataUri).toBe("");
  });
});

describe("getBusinessSettings — empty-string values are treated as unset", () => {
  it("falls through to the default when a key holds an empty string", async () => {
    mockRows = [
      { key: "enquiry_stale_days", value: "" },
      { key: "contact_email", value: "   " },
      { key: "invoice_thanks_line", value: "" },
    ];
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.enquiryStaleDays).toBe(7);
    expect(s.contactEmail).toBe("info@it-guru.co.za");
    expect(s.invoiceThanksLine).toBe("Thank you for your business.");
  });
});

describe("getBusinessSettings — DB values override defaults", () => {
  it("parses a valid bank_options JSON array into BankOption[]", async () => {
    mockRows = [
      {
        key: "bank_options",
        value: JSON.stringify([
          {
            accountName: "New Name",
            bank: "Capitec",
            accountNumber: "111 222 333",
            branchCode: "470 010",
          },
        ]),
      },
    ];
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.bankOptions).toEqual([
      {
        accountName: "New Name",
        bank: "Capitec",
        accountNumber: "111 222 333",
        branchCode: "470 010",
      },
    ]);
  });

  it("uses a DB numeric/text value when present and non-empty", async () => {
    mockRows = [
      { key: "enquiry_stale_days", value: "14" },
      { key: "invoice_thanks_line", value: "Cheers." },
    ];
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.enquiryStaleDays).toBe(14);
    expect(s.invoiceThanksLine).toBe("Cheers.");
  });

  it("falls back to the default bank array (never throws) when bank_options JSON is malformed", async () => {
    mockRows = [{ key: "bank_options", value: "{not valid json" }];
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.bankOptions).toHaveLength(2);
    expect(s.bankOptions[0].bank).toBe("Discovery Bank");
  });

  it("falls back to the default identity when business_identity fails schema validation", async () => {
    mockRows = [
      { key: "business_identity", value: JSON.stringify({ companyName: "" }) },
    ];
    const { getBusinessSettings } = await import("./business-settings");
    const s = await getBusinessSettings();
    expect(s.identity.companyName).toBe("IT-Guru Online");
  });
});

describe("fromEmailSchema", () => {
  it("rejects addresses off the it-guru.co.za domain", async () => {
    const { fromEmailSchema } = await import("./business-settings");
    expect(fromEmailSchema.safeParse("x@gmail.com").success).toBe(false);
    expect(fromEmailSchema.safeParse("Name <x@example.com>").success).toBe(false);
  });

  it("accepts bare and display-name addresses on it-guru.co.za", async () => {
    const { fromEmailSchema } = await import("./business-settings");
    expect(fromEmailSchema.safeParse("info@it-guru.co.za").success).toBe(true);
    expect(
      fromEmailSchema.safeParse("Support <support@it-guru.co.za>").success
    ).toBe(true);
  });
});

describe("logoSchema", () => {
  it("accepts small PNG and JPEG data URIs", async () => {
    const { logoSchema } = await import("./business-settings");
    expect(logoSchema.safeParse("data:image/png;base64,AAAA").success).toBe(true);
    expect(logoSchema.safeParse("data:image/jpeg;base64,AAAA").success).toBe(true);
  });

  it("rejects SVG and oversized (> 400 KB) payloads", async () => {
    const { logoSchema } = await import("./business-settings");
    expect(logoSchema.safeParse("data:image/svg+xml,<svg/>").success).toBe(false);
    const bigB64 = "A".repeat(Math.ceil((400 * 1024 + 1) * 4 / 3));
    expect(logoSchema.safeParse(`data:image/png;base64,${bigB64}`).success).toBe(
      false
    );
  });
});
