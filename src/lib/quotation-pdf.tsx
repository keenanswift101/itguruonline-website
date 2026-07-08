import { renderToBuffer } from "@react-pdf/renderer";
import { QuotationDocument } from "@/components/pdf/QuotationDocument";
import type { quotations, quotationLineItems } from "@/lib/db/schema";
import type { BusinessSettings } from "@/lib/business-settings";

type QuotationRow = typeof quotations.$inferSelect;
type LineItemRow = typeof quotationLineItems.$inferSelect;

/**
 * Single source of truth for rendering a quotation to PDF bytes.
 * Reused by the download route AND (10-04) the send/resend email paths so
 * the emailed PDF can never drift from the downloaded one. Business settings
 * (identity/logo/doc-text, NO banking per D-06) are injected by the caller.
 */
export async function generateQuotationPdfBuffer(
  quotation: QuotationRow,
  lineItems: LineItemRow[],
  business: BusinessSettings,
): Promise<Buffer> {
  return renderToBuffer(
    <QuotationDocument quotation={quotation} lineItems={lineItems} business={business} />
  );
}
