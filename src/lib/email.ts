import { Resend } from "resend";
import { getBusinessSettings } from "@/lib/business-settings";
import type { BusinessIdentity } from "@/lib/business-settings";

const resend = new Resend(process.env.RESEND_API_KEY);

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "info@it-guru.co.za";

/** Escapes HTML special characters to prevent injection into email markup. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://it-guru.co.za";
const LOGO_URL = `${BASE_URL}/FullLogo_Transparent.png`;
const SIGNATURE_BG_URL = `${BASE_URL}/footer_bg.png`;

/**
 * Wraps body content in a branded HTML shell shared by all outgoing emails.
 *
 * Built table-based with every style declared inline — webmail clients
 * (Outlook desktop, Gmail, Yahoo, Apple Mail) strip <style> blocks and don't
 * support flexbox/grid, so this intentionally avoids both to render
 * consistently everywhere.
 *
 * The signature block renders from an optional `identity` (SET-02 owner-editable
 * business identity). When omitted it falls back to DEFAULT_IDENTITY — the exact
 * current hardcoded values — so existing callers stay byte-for-byte unchanged.
 * The header logo stays a hosted static asset (D-08: Gmail blocks data URIs).
 */
const DEFAULT_IDENTITY: BusinessIdentity = {
  companyName: "IT-Guru Online",
  addressLines: ["Kuils River, Western Cape, South Africa"],
  email: "info@it-guru.co.za",
  phone: "+27 72 962 7608",
  website: "it-guru.co.za",
};

export function emailLayout(
  title: string,
  bodyHtml: string,
  identity?: BusinessIdentity
): string {
  const id = identity ?? DEFAULT_IDENTITY;
  const websiteHref = id.website.match(/^https?:\/\//)
    ? id.website
    : `https://${id.website}`;
  const telHref = `tel:${id.phone.replace(/\s+/g, "")}`;
  const addressHtml = id.addressLines.map(escapeHtml).join("<br />");
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${title}</title>
  </head>
  <body style="margin:0; padding:0; background-color:#0b1220; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b1220;">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px; background-color:#ffffff; border-radius:12px; overflow:hidden;">
            <!-- Header banner -->
            <tr>
              <td align="center" style="background-color:#1e3a8a; padding:28px 24px;">
                <img src="${LOGO_URL}" width="168" alt="IT-Guru Online" style="display:block; border:0; outline:none; text-decoration:none; max-width:168px;" />
              </td>
            </tr>
            <!-- Title -->
            <tr>
              <td style="padding:32px 32px 8px 32px;">
                <h1 style="margin:0; font-size:20px; line-height:1.3; color:#0f172a; font-family:-apple-system,Helvetica,Arial,sans-serif;">${title}</h1>
              </td>
            </tr>
            <!-- Body -->
            <tr>
              <td style="padding:8px 32px 32px 32px; font-size:14px; line-height:1.65; color:#334155;">
                ${bodyHtml}
              </td>
            </tr>
            <!-- Divider -->
            <tr>
              <td style="padding:0 32px;">
                <hr style="border:none; border-top:1px solid #e2e8f0; margin:0;" />
              </td>
            </tr>
            <!-- Signature — footer_bg image, with a solid navy fallback for clients that block images -->
            <tr>
              <td
                background="${SIGNATURE_BG_URL}"
                style="background-color:#0b1220; background-image:url('${SIGNATURE_BG_URL}'); background-size:cover; background-position:center; padding:24px 32px 32px 32px;"
              >
                <!--[if gte mso 9]>
                <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:496px;">
                  <v:fill type="frame" src="${SIGNATURE_BG_URL}" color="#0b1220" />
                  <v:textbox inset="0,0,0,0">
                <![endif]-->
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-size:13px; color:#ffffff; font-weight:700;">${escapeHtml(id.companyName)}</td>
                  </tr>
                  <tr>
                    <td style="font-size:11px; color:#2dd4bf; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; padding-top:2px;">
                      Your IT Needs, Our Priority
                    </td>
                  </tr>
                  <tr>
                    <td style="font-size:12px; color:#cbd5e1; padding-top:10px; line-height:1.7;">
                      ${addressHtml}<br />
                      <a href="mailto:${escapeHtml(id.email)}" style="color:#7dd3fc; text-decoration:none;">${escapeHtml(id.email)}</a>
                      &middot;
                      <a href="${escapeHtml(telHref)}" style="color:#7dd3fc; text-decoration:none;">${escapeHtml(id.phone)}</a><br />
                      <a href="${escapeHtml(websiteHref)}" style="color:#7dd3fc; text-decoration:none;">${escapeHtml(id.website)}</a>
                    </td>
                  </tr>
                </table>
                <!--[if gte mso 9]>
                  </v:textbox>
                </v:rect>
                <![endif]-->
              </td>
            </tr>
          </table>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
            <tr>
              <td align="center" style="padding:16px 8px; font-size:11px; color:#64748b;">
                You're receiving this email because of an enquiry or application submitted at it-guru.co.za.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer | string }[];
}

// Every outgoing email is BCC'd to the business inbox (owner requirement:
// IT-Guru must have a copy of all automation + transactional mail). The copy
// address is now DB-driven (SET-04, via getBusinessSettings) — passed in from
// sendEmail. Skipped when already a direct recipient. Set the address to "off"
// (Settings or EMAIL_BCC_COPY fallback) to disable entirely.
function bccCopyFor(
  to: string | string[],
  bccCopyAddress: string
): string | undefined {
  if (bccCopyAddress.toLowerCase() === "off") return undefined;
  const recipients = (Array.isArray(to) ? to : [to]).map((r) => r.toLowerCase());
  if (recipients.includes(bccCopyAddress.toLowerCase())) return undefined;
  return bccCopyAddress;
}

/**
 * Sends an email via Resend. Failures are logged but never thrown — a missing
 * notification shouldn't fail the form submission it's attached to.
 */
export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
  attachments,
}: SendEmailOptions): Promise<void> {
  if (!process.env.RESEND_API_KEY) {
    console.warn("[email] RESEND_API_KEY not set — skipping send.");
    return;
  }

  // Single choke point: from-address + BCC-copy are DB-driven (SET-04/D-11),
  // falling back to env/default inside getBusinessSettings.
  const business = await getBusinessSettings();
  const bcc = bccCopyFor(to, business.bccCopyAddress);

  try {
    const { error } = await resend.emails.send({
      from: business.fromEmail,
      to,
      subject,
      html,
      ...(bcc ? { bcc } : {}),
      ...(replyTo ? { replyTo } : {}),
      ...(attachments ? { attachments } : {}),
    });

    if (error) {
      console.error("[email] Resend error:", error);
    }
  } catch (err) {
    console.error("[email] Failed to send:", err);
  }
}
