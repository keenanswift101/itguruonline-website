import { db } from "@/lib/db/index";
import { hostingPackages, domainPrices, siteSettings, addons } from "@/lib/db/schema";
import { asc, eq } from "drizzle-orm";
import type { InferSelectModel } from "drizzle-orm";

export type HostingPackageRow = InferSelectModel<typeof hostingPackages>;

/** Serializable subset safe to pass server -> client (no Date fields). */
export interface HostingPackageDTO {
  id: number;
  slug: string;
  name: string;
  priceRands: number;
  pricePeriod: string;
  description: string;
  features: string[]; // split from newline-separated TEXT
  isPopular: boolean;
  sortOrder: number;
  isActive: boolean;
}

function toHostingDTO(r: HostingPackageRow): HostingPackageDTO {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    priceRands: r.priceRands,
    pricePeriod: r.pricePeriod,
    description: r.description,
    features: r.features ? r.features.split("\n").filter(Boolean) : [],
    isPopular: r.isPopular,
    sortOrder: r.sortOrder,
    isActive: r.isActive,
  };
}

/** PUBLIC — active-only hosting packages, for the marketing site + registration wizard. */
export async function getHostingPackages(): Promise<HostingPackageDTO[]> {
  const rows = await db
    .select()
    .from(hostingPackages)
    .where(eq(hostingPackages.isActive, true))
    .orderBy(asc(hostingPackages.sortOrder));
  return rows.map(toHostingDTO);
}

/** ADMIN — all hosting packages (incl. inactive), so the owner can see/reactivate. */
export async function getAllHostingPackagesAdmin(): Promise<HostingPackageDTO[]> {
  const rows = await db.select().from(hostingPackages).orderBy(asc(hostingPackages.sortOrder));
  return rows.map(toHostingDTO);
}

/** tld -> price (rands) or null. JSON-serializable for client props. PUBLIC — active-only. */
export async function getDomainPriceMap(): Promise<Record<string, number | null>> {
  const rows = await db.select().from(domainPrices).where(eq(domainPrices.isActive, true));
  return Object.fromEntries(rows.map((r) => [r.tld, r.priceRands ?? null]));
}

/** ADMIN row shape — carries isActive (the map shape can't). */
export interface DomainPriceAdminRow {
  tld: string;
  priceRands: number | null;
  isActive: boolean;
}

/** ADMIN — all domain prices (incl. inactive). */
export async function getAllDomainPricesAdmin(): Promise<DomainPriceAdminRow[]> {
  const rows = await db.select().from(domainPrices).orderBy(asc(domainPrices.tld));
  return rows.map((r) => ({ tld: r.tld, priceRands: r.priceRands ?? null, isActive: r.isActive }));
}

/** Serializable subset safe to pass server -> client (no Date fields). */
export interface AddonDTO {
  id: number;
  name: string;
  description: string;
  priceRands: number;
  pricePeriod: string;
  isActive: boolean;
  sortOrder: number;
}

function toAddonDTO(r: typeof addons.$inferSelect): AddonDTO {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    priceRands: r.priceRands,
    pricePeriod: r.pricePeriod,
    isActive: r.isActive,
    sortOrder: r.sortOrder,
  };
}

/** PUBLIC — active-only add-ons. */
export async function getAddons(): Promise<AddonDTO[]> {
  const rows = await db
    .select()
    .from(addons)
    .where(eq(addons.isActive, true))
    .orderBy(asc(addons.sortOrder));
  return rows.map(toAddonDTO);
}

/** ADMIN — all add-ons (incl. inactive). */
export async function getAllAddonsAdmin(): Promise<AddonDTO[]> {
  const rows = await db.select().from(addons).orderBy(asc(addons.sortOrder));
  return rows.map(toAddonDTO);
}

/** key -> value map for site_settings. */
export async function getSiteSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(siteSettings);
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
