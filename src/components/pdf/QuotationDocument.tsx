import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import { styles, formatRands } from "@/components/pdf/pdf-shared";
import { formatQuotationNumber } from "@/lib/quotations";
import { getLogoDataUri } from "@/components/pdf/pdf-logo";
import type { BusinessSettings } from "@/lib/business-settings";

/**
 * Server-only react-pdf quotation document (QUOTE-03/QUOTE-06). Structural
 * sibling of InvoiceDocument — shares styles/formatRands via pdf-shared.ts
 * but differs meaningfully: no PAID stamp, no invoice number, a Valid Until
 * date instead of Due Date, and a validity/terms footer instead of bank/EFT
 * details (a quotation is a proposal, not yet a request for payment).
 */

export interface QuotationPdfQuotation {
  id: number;
  clientName: string;
  clientEmail: string | null;
  billingAddress: string | null;
  issueDate: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  status: string; // 'draft' | 'sent' | 'accepted' | 'declined'
  totalRands: number;
}

export interface QuotationPdfLineItem {
  description: string;
  quantity: number;
  unitPriceRands: number;
  lineTotalRands: number;
}

export interface QuotationDocumentProps {
  quotation: QuotationPdfQuotation;
  lineItems: QuotationPdfLineItem[];
  business: BusinessSettings;
}

export function QuotationDocument({ quotation, lineItems, business }: QuotationDocumentProps) {
  const heading = quotation.status === "draft" ? "Draft Quotation" : "Quotation";
  const reference = formatQuotationNumber(quotation.id);
  // DB-uploaded logo wins; bundled public/FullLogo_Transparent.png is the D-09 fallback.
  const logoSrc = business.logoDataUri || getLogoDataUri();
  // Validity line supports a {validUntil} token; render as-is otherwise (D-06: no banking).
  const validityLine = business.quotationValidityLine.replace(
    "{validUntil}",
    quotation.validUntil
  );

  return (
    <Document title={`${heading} ${reference}`} author="IT-Guru Online">
      <Page size="A4" style={styles.page}>
        {/* Header: heading + reference left, company identity right */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.invoiceNumber}>{reference}</Text>
          </View>
          <View style={styles.companyBlock}>
            {logoSrc ? (
              <Image src={logoSrc} style={styles.logo} />
            ) : (
              <Text style={styles.companyName}>{business.identity.companyName}</Text>
            )}
            {business.identity.addressLines.map((line, idx) => (
              <Text key={idx} style={styles.companyMeta}>
                {line}
              </Text>
            ))}
            <Text style={styles.companyMeta}>{business.identity.website}</Text>
          </View>
        </View>

        <View style={styles.rule} />

        {/* Client block left, dates right */}
        <View style={styles.metaRow}>
          <View>
            <Text style={styles.blockLabel}>Billed To</Text>
            <Text style={styles.clientName}>{quotation.clientName}</Text>
            {quotation.clientEmail ? (
              <Text style={styles.clientLine}>{quotation.clientEmail}</Text>
            ) : null}
            {quotation.billingAddress
              ? quotation.billingAddress
                  .split("\n")
                  .map((line, idx) => (
                    <Text key={idx} style={styles.clientLine}>
                      {line}
                    </Text>
                  ))
              : null}
          </View>
          <View style={styles.dateBlock}>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>Issue Date</Text>
              <Text style={styles.dateValue}>{quotation.issueDate}</Text>
            </View>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>Valid Until</Text>
              <Text style={styles.dateValue}>{quotation.validUntil}</Text>
            </View>
          </View>
        </View>

        {/* Line items table */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.th, styles.colDescription]}>Description</Text>
            <Text style={[styles.th, styles.colQty]}>Qty</Text>
            <Text style={[styles.th, styles.colUnit]}>Unit Price</Text>
            <Text style={[styles.th, styles.colTotal]}>Line Total</Text>
          </View>
          {lineItems.map((item, idx) => (
            <View key={idx} style={styles.tr}>
              <Text style={[styles.td, styles.colDescription]}>
                {item.description}
              </Text>
              <Text style={[styles.td, styles.colQty]}>{item.quantity}</Text>
              <Text style={[styles.td, styles.colUnit]}>
                {formatRands(item.unitPriceRands)}
              </Text>
              <Text style={[styles.td, styles.colTotal]}>
                {formatRands(item.lineTotalRands)}
              </Text>
            </View>
          ))}
        </View>

        {/* Total — plain total only, no tax breakdown (not VAT-registered) */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatRands(quotation.totalRands)}</Text>
        </View>

        {/* Footer: validity/terms — NOT bank/EFT details (quotation isn't a payment request yet, D-06) */}
        <View style={styles.footer}>
          <Text style={styles.footerHeading}>Validity</Text>
          <Text style={styles.clientLine}>{validityLine}</Text>
          <Text style={styles.clientLine}>{business.quotationTermsLine}</Text>
          <Text style={styles.thanks}>{business.quotationThanksLine}</Text>
        </View>
      </Page>
    </Document>
  );
}
