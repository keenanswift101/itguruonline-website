import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/pricing";
import ChangePasswordForm from "@/components/forms/ChangePasswordForm";
import { SiteSettingsForm } from "./SiteSettingsForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const settings = await getSiteSettings();

  return (
    <main className="p-8 space-y-10">
      <div>
        <a href="/admin/dashboard" className="text-sm text-(--text-secondary) hover:text-(--text-primary) underline">
          ← Back to Dashboard
        </a>
        <h1 className="text-2xl font-bold text-(--text-primary) mt-2">Settings</h1>
      </div>

      <section aria-label="Site settings" className="space-y-3 max-w-3xl">
        <h2 className="text-lg font-semibold text-(--text-primary)">Site Settings</h2>
        <SiteSettingsForm settings={settings} />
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
