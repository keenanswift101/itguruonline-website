import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import { formatInvoiceNumber } from "@/lib/invoices";
import { styles, formatRands } from "@/components/pdf/pdf-shared";
import { getLogoDataUri } from "@/components/pdf/pdf-logo";
import type { BusinessSettings } from "@/lib/business-settings";

/**
 * Server-only react-pdf invoice document (D-01). Rendered exclusively via
 * renderToBuffer in the PDF route handler — never imported client-side.
 *
 * SARS compliance (D-05, non-negotiable): the heading is "Invoice" (sent/paid)
 * or "Draft Invoice" (draft) — never any other invoice designation. IT-Guru is
 * not registered for value-added tax, so no tax wording or tax breakdown
 * lines may ever appear on this document.
 */

export interface InvoicePdfInvoice {
  clientName: string;
  clientEmail: string | null;
  billingAddress: string | null;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: string; // 'draft' | 'sent' | 'paid'
  fiscalYear: number | null;
  sequenceNumber: number | null;
  totalRands: number;
}

export interface InvoicePdfLineItem {
  description: string;
  quantity: number;
  unitPriceRands: number;
  lineTotalRands: number;
}

export interface InvoiceDocumentProps {
  invoice: InvoicePdfInvoice;
  lineItems: InvoicePdfLineItem[];
  business: BusinessSettings;
}

export function InvoiceDocument({ invoice, lineItems, business }: InvoiceDocumentProps) {
  const heading = invoice.status === "draft" ? "Draft Invoice" : "Invoice";
  const number = formatInvoiceNumber(invoice.fiscalYear, invoice.sequenceNumber);
  // DB-uploaded logo wins; bundled public/FullLogo_Transparent.png is the D-09 fallback.
  const logoSrc = business.logoDataUri || getLogoDataUri();

  return (
    <Document title={`${heading} ${number}`} author="IT-Guru Online">
      <Page size="A4" style={styles.page}>
        {/* Header: heading + number left, company identity right */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.heading}>{heading}</Text>
            <Text style={styles.invoiceNumber}>{number}</Text>
            {invoice.status === "paid" ? (
              <Text style={styles.paidStamp}>PAID</Text>
            ) : null}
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
            <Text style={styles.clientName}>{invoice.clientName}</Text>
            {invoice.clientEmail ? (
              <Text style={styles.clientLine}>{invoice.clientEmail}</Text>
            ) : null}
            {invoice.billingAddress
              ? invoice.billingAddress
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
              <Text style={styles.dateValue}>{invoice.issueDate}</Text>
            </View>
            <View style={styles.dateRow}>
              <Text style={styles.dateLabel}>Due Date</Text>
              <Text style={styles.dateValue}>{invoice.dueDate}</Text>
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

        {/* Total — plain total only, no tax breakdown (D-05) */}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatRands(invoice.totalRands)}</Text>
        </View>

        {/* Footer: EFT banking details + sign-off (bank options driven by DB, D-05) */}
        <View style={styles.footer}>
          <Text style={styles.footerHeading}>Payment via EFT</Text>
          <View style={styles.bankOptionsRow}>
            {business.bankOptions.map((o, i) => {
              const rows: Array<[string, string]> = [
                ["Name", o.accountName],
                ["Bank", o.bank],
                ["Account Number", o.accountNumber],
                ["Branch Code", o.branchCode],
              ];
              return (
                <View key={i} style={styles.bankOption}>
                  <Text style={styles.bankOptionLabel}>{`Option ${i + 1}`}</Text>
                  {rows.map(([label, value]) => (
                    <View key={label} style={styles.bankRow}>
                      <Text style={styles.bankLabel}>{label}</Text>
                      <Text style={styles.bankValue}>{value}</Text>
                    </View>
                  ))}
                </View>
              );
            })}
          </View>
          <View style={styles.bankRow}>
            <Text style={styles.bankLabel}>Reference</Text>
            <Text style={styles.bankValue}>{number}</Text>
          </View>
          {business.invoiceNotes ? (
            <Text style={styles.clientLine}>{business.invoiceNotes}</Text>
          ) : null}
          <Text style={styles.thanks}>{business.invoiceThanksLine}</Text>
        </View>
      </Page>
    </Document>
  );
}
