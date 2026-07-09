import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getBusinessSettings } from "@/lib/business-settings";
import ChangePasswordForm from "@/components/forms/ChangePasswordForm";
import { IdentityCard } from "./IdentityCard";
import { BankingCard } from "./BankingCard";
import { NotificationsCard } from "./NotificationsCard";
import { DocumentTextCard } from "./DocumentTextCard";
import { LogoCard } from "./LogoCard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const settings = await getBusinessSettings();

  return (
    <main className="p-8 space-y-10">
      <div>
        <a
          href="/admin/dashboard"
          className="text-sm text-(--text-secondary) hover:text-(--text-primary) underline"
        >
          ← Back to Dashboard
        </a>
        <h1 className="text-2xl font-bold text-(--text-primary) mt-2">Business Settings</h1>
        <p className="text-sm text-(--text-secondary) mt-1">
          Edit any business detail below — changes apply to the next PDF, email, or page
          with no code deploy.
        </p>
      </div>

      <section aria-label="Business settings" className="space-y-6 max-w-3xl">
        <IdentityCard identity={settings.identity} fromEmail={settings.fromEmail} />

        <BankingCard bankOptions={settings.bankOptions} />

        <DocumentTextCard
          invoiceNotes={settings.invoiceNotes}
          invoiceThanksLine={settings.invoiceThanksLine}
          quotationValidityLine={settings.quotationValidityLine}
          quotationTermsLine={settings.quotationTermsLine}
          quotationThanksLine={settings.quotationThanksLine}
          hostingSetupFeeNote={settings.hostingSetupFeeNote}
        />

        <NotificationsCard
          reminderRecipientEmail={settings.reminderRecipientEmail}
          bccCopyAddress={settings.bccCopyAddress}
          contactEmail={settings.contactEmail}
          enquiryStaleDays={settings.enquiryStaleDays}
          invoiceOverdueReminderDays={settings.invoiceOverdueReminderDays}
        />

        <LogoCard logoDataUri={settings.logoDataUri} />
      </section>

      <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-8 max-w-md w-full">
        <h2 className="text-lg font-semibold text-(--text-primary) mb-1">Change Password</h2>
        <p className="text-sm text-(--text-secondary) mb-6">
          Signed in as <span className="text-(--text-primary)">{session.email}</span>
        </p>
        <ChangePasswordForm />
      </div>
    </main>
  );
}
