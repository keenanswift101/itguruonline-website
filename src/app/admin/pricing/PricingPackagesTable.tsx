"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import type { HostingPackageDTO } from "@/lib/pricing";

interface EditableFields {
  name: string;
  priceRands: string;
  pricePeriod: string;
  description: string;
  features: string;
  isPopular: boolean;
}

function toEditable(pkg: HostingPackageDTO): EditableFields {
  return {
    name: pkg.name,
    priceRands: String(pkg.priceRands),
    pricePeriod: pkg.pricePeriod,
    description: pkg.description,
    features: pkg.features.join("\n"),
    isPopular: pkg.isPopular,
  };
}

function PackageCard({ pkg }: { pkg: HostingPackageDTO }) {
  const router = useRouter();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState<EditableFields>(() => toEditable(pkg));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function startEdit() {
    setFields(toEditable(pkg));
    setIsEditing(true);
  }

  function cancel() {
    setFields(toEditable(pkg));
    setIsEditing(false);
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/pricing/packages/${pkg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          priceRands: Number(fields.priceRands),
          pricePeriod: fields.pricePeriod,
          description: fields.description,
          features: fields.features,
          isPopular: fields.isPopular,
        }),
      });
      if (res.ok) {
        toast.success("Package saved.");
        setIsEditing(false);
        router.refresh();
      } else {
        toast.error("Save failed — check the fields and try again.");
      }
    } catch {
      toast.error("Save failed — check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive() {
    setToggling(true);
    try {
      const res = await fetch(`/api/admin/pricing/packages/${pkg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !pkg.isActive }),
      });
      if (res.ok) {
        toast.success(pkg.isActive ? "Deactivated." : "Reactivated.");
        router.refresh();
      } else {
        toast.error("Action failed.");
      }
    } catch {
      toast.error("Action failed.");
    } finally {
      setToggling(false);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/pricing/packages/${pkg.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Package deleted.");
        router.refresh();
      } else {
        toast.error("Delete failed.");
        setConfirmingDelete(false);
      }
    } catch {
      toast.error("Delete failed.");
      setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  }

  if (isEditing) {
    return (
      <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-48 space-y-1">
            <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
              Name
            </label>
            <input
              type="text"
              value={fields.name}
              onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
              className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
            />
          </div>

          <label className="text-xs font-medium text-(--text-secondary) flex items-center gap-2">
            <input
              type="checkbox"
              checked={fields.isPopular}
              onChange={(e) => setFields((f) => ({ ...f, isPopular: e.target.checked }))}
              className="rounded"
            />
            Most Popular
          </label>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
              Price (R)
            </label>
            <input
              type="number"
              value={fields.priceRands}
              onChange={(e) => setFields((f) => ({ ...f, priceRands: e.target.value }))}
              className="w-28 rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
              min={1}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
              Period
            </label>
            <select
              value={fields.pricePeriod}
              onChange={(e) => setFields((f) => ({ ...f, pricePeriod: e.target.value }))}
              className="rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) scheme-dark focus:outline-none focus:ring-1 focus:ring-white/30"
              style={{ colorScheme: "dark" }}
            >
              <option value="mo" className="bg-(--bg-primary) text-(--text-primary)">
                per month
              </option>
              <option value="yr" className="bg-(--bg-primary) text-(--text-primary)">
                per year
              </option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Description
          </label>
          <input
            type="text"
            value={fields.description}
            onChange={(e) => setFields((f) => ({ ...f, description: e.target.value }))}
            className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Features (one per line)
          </label>
          <textarea
            value={fields.features}
            onChange={(e) => setFields((f) => ({ ...f, features: e.target.value }))}
            rows={4}
            className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30 resize-y"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="btn-metallic px-4 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <span className="inline-flex items-center gap-2">
                <Spinner /> Saving…
              </span>
            ) : (
              "Save Changes"
            )}
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={saving}
            className="btn-glass px-4 py-2 text-sm disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-3 ${
        pkg.isActive ? "" : "opacity-50"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-(--text-primary)">
          {pkg.name}
          {pkg.isPopular && (
            <span className="ml-2 rounded-full bg-[#00aaff]/15 px-2 py-0.5 text-xs font-medium text-[#00aaff] align-middle">
              Most Popular
            </span>
          )}
        </h3>
        <p className="text-lg font-bold text-(--text-primary)">
          R{pkg.priceRands}
          <span className="text-sm font-normal text-(--text-secondary)">
            /{pkg.pricePeriod === "mo" ? "month" : "year"}
          </span>
        </p>
      </div>

      <p className="text-sm text-(--text-secondary)">{pkg.description}</p>

      {pkg.features.length > 0 && (
        <ul className="list-disc list-inside text-sm text-(--text-secondary) space-y-0.5">
          {pkg.features.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <button type="button" onClick={startEdit} className="btn-glass px-4 py-1.5 text-sm">
          Edit
        </button>
        <button
          type="button"
          onClick={toggleActive}
          disabled={toggling}
          className="px-4 py-1.5 text-sm rounded-lg border border-(--border-color) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-60"
        >
          {toggling ? (
            <span className="inline-flex items-center gap-2">
              <Spinner /> Working…
            </span>
          ) : pkg.isActive ? (
            "Deactivate"
          ) : (
            "Reactivate"
          )}
        </button>
        {confirmingDelete ? (
          <span className="inline-flex items-center gap-2">
            <span className="text-xs text-red-400">Really delete?</span>
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              className="px-3 py-1.5 text-sm rounded-lg border border-red-400/50 text-red-400 hover:bg-red-400/10 disabled:opacity-60"
            >
              {deleting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner /> Deleting…
                </span>
              ) : (
                "Delete"
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
              className="px-3 py-1.5 text-sm rounded-lg border border-(--border-color) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-60"
            >
              Keep
            </button>
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="px-4 py-1.5 text-sm rounded-lg border border-red-400/30 text-red-400/80 hover:text-red-400 hover:border-red-400/50 disabled:opacity-60"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

const emptyNewPackage = {
  name: "",
  priceRands: "",
  pricePeriod: "mo",
  description: "",
  features: "",
  isPopular: false,
};

function AddPackageForm() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(emptyNewPackage);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  function close() {
    setOpen(false);
    setFields(emptyNewPackage);
    setErrors({});
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch("/api/admin/pricing/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          priceRands: Number(fields.priceRands),
          pricePeriod: fields.pricePeriod,
          description: fields.description,
          features: fields.features,
          isPopular: fields.isPopular,
        }),
      });

      if (res.status === 201) {
        toast.success("Package created.");
        close();
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        setErrors(data.fields as Record<string, string[]>);
        toast.error("Please fix the highlighted fields.");
      } else {
        toast.error(data.error ?? "Failed to create package.");
      }
    } catch {
      toast.error("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-glass px-4 py-2 text-sm">
        + Add Package
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Add package"
      className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4"
    >
      <h3 className="text-sm font-semibold text-(--text-primary)">Add Package</h3>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-48 space-y-1">
          <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Name
          </label>
          <input
            type="text"
            value={fields.name}
            onChange={(e) => setFields((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
          />
          {errors.name && <p className="text-xs text-red-400">{errors.name[0]}</p>}
        </div>

        <label className="text-xs font-medium text-(--text-secondary) flex items-center gap-2">
          <input
            type="checkbox"
            checked={fields.isPopular}
            onChange={(e) => setFields((f) => ({ ...f, isPopular: e.target.checked }))}
            className="rounded"
          />
          Most Popular
        </label>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Price (R)
          </label>
          <input
            type="number"
            value={fields.priceRands}
            onChange={(e) => setFields((f) => ({ ...f, priceRands: e.target.value }))}
            className="w-28 rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
            min={1}
          />
          {errors.priceRands && <p className="text-xs text-red-400">{errors.priceRands[0]}</p>}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Period
          </label>
          <select
            value={fields.pricePeriod}
            onChange={(e) => setFields((f) => ({ ...f, pricePeriod: e.target.value }))}
            className="rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) scheme-dark focus:outline-none focus:ring-1 focus:ring-white/30"
            style={{ colorScheme: "dark" }}
          >
            <option value="mo" className="bg-(--bg-primary) text-(--text-primary)">
              per month
            </option>
            <option value="yr" className="bg-(--bg-primary) text-(--text-primary)">
              per year
            </option>
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
          Description
        </label>
        <input
          type="text"
          value={fields.description}
          onChange={(e) => setFields((f) => ({ ...f, description: e.target.value }))}
          className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
        />
        {errors.description && <p className="text-xs text-red-400">{errors.description[0]}</p>}
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
          Features (one per line)
        </label>
        <textarea
          value={fields.features}
          onChange={(e) => setFields((f) => ({ ...f, features: e.target.value }))}
          rows={4}
          className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30 resize-y"
        />
        {errors.features && <p className="text-xs text-red-400">{errors.features[0]}</p>}
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="btn-metallic px-4 py-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Spinner /> Creating…
            </span>
          ) : (
            "Create"
          )}
        </button>
        <button
          type="button"
          onClick={close}
          disabled={submitting}
          className="btn-glass px-4 py-2 text-sm disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

interface PricingPackagesTableProps {
  packages: HostingPackageDTO[];
}

export function PricingPackagesTable({ packages }: PricingPackagesTableProps) {
  return (
    <div className="space-y-4">
      <AddPackageForm />
      {packages.length === 0 ? (
        <p className="text-sm text-(--text-secondary)">No packages yet — add one above.</p>
      ) : (
        packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)
      )}
    </div>
  );
}
