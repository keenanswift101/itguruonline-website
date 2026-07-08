import { renderToBuffer } from "@react-pdf/renderer";
import { InvoiceDocument } from "@/components/pdf/InvoiceDocument";
import type { invoices, invoiceLineItems } from "@/lib/db/schema";
import type { BusinessSettings } from "@/lib/business-settings";

type InvoiceRow = typeof invoices.$inferSelect;
type LineItemRow = typeof invoiceLineItems.$inferSelect;

/**
 * Single source of truth for rendering an invoice to PDF bytes.
 * Reused by the download route AND the send/resend email paths so the
 * emailed PDF can never drift from the downloaded one. Business settings
 * (bank/identity/logo/doc-text) are fetched by the caller and injected here.
 */
export async function generateInvoicePdfBuffer(
  invoice: InvoiceRow,
  lineItems: LineItemRow[],
  business: BusinessSettings,
): Promise<Buffer> {
  return renderToBuffer(
    <InvoiceDocument invoice={invoice} lineItems={lineItems} business={business} />
  );
}
