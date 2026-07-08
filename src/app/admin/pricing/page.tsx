import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAllHostingPackagesAdmin, getAllDomainPricesAdmin, getAllAddonsAdmin } from "@/lib/pricing";
import { PricingPackagesTable } from "./PricingPackagesTable";
import { DomainPricesTable } from "./DomainPricesTable";
import { AddonsTable } from "./AddonsTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin — Pricing" };

export default async function AdminPricingPage() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  const [packages, domainRows, addons] = await Promise.all([
    getAllHostingPackagesAdmin(),
    getAllDomainPricesAdmin(),
    getAllAddonsAdmin(),
  ]);

  return (
    <main className="mx-auto max-w-5xl p-8 space-y-10">
      <header>
        <h1 className="text-2xl font-bold text-(--text-primary)">Pricing</h1>
        <p className="text-(--text-secondary) text-sm mt-1">
          Edit a card, then Save Changes to publish. Deactivated items are hidden from the public site but kept here.
        </p>
      </header>

      <section aria-label="Hosting packages" className="space-y-3">
        <h2 className="text-lg font-semibold text-(--text-primary)">Hosting Packages</h2>
        <PricingPackagesTable packages={packages} />
      </section>

      <section aria-label="Domain prices" className="space-y-3">
        <h2 className="text-lg font-semibold text-(--text-primary)">Domain Prices</h2>
        <DomainPricesTable rows={domainRows} />
      </section>

      <section aria-label="Add-ons" className="space-y-3">
        <h2 className="text-lg font-semibold text-(--text-primary)">Add-ons</h2>
        <AddonsTable addons={addons} />
      </section>
    </main>
  );
}
