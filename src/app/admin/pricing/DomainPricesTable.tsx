"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import type { DomainPriceAdminRow } from "@/lib/pricing";

function DomainRow({ row }: { row: DomainPriceAdminRow }) {
  const router = useRouter();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [price, setPrice] = useState(row.priceRands != null ? String(row.priceRands) : "");
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const url = `/api/admin/pricing/domains/${encodeURIComponent(row.tld)}`;

  function startEdit() {
    setPrice(row.priceRands != null ? String(row.priceRands) : "");
    setIsEditing(true);
  }

  function cancel() {
    setPrice(row.priceRands != null ? String(row.priceRands) : "");
    setIsEditing(false);
  }

  async function save() {
    setSaving(true);
    try {
      const trimmed = price.trim();
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceRands: trimmed === "" ? null : Number(trimmed) }),
      });
      if (res.ok) {
        toast.success("Domain price saved.");
        setIsEditing(false);
        router.refresh();
      } else {
        toast.error("Save failed — check the price and try again.");
      }
    } catch {
      toast.error("Save failed — check the price and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive() {
    setToggling(true);
    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !row.isActive }),
      });
      if (res.ok) {
        toast.success(row.isActive ? "Deactivated." : "Reactivated.");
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
      const res = await fetch(url, { method: "DELETE" });
      if (res.ok) {
        toast.success("TLD deleted.");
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

  return (
    <tr className={`border-b border-(--border-color) last:border-0 ${row.isActive ? "" : "opacity-50"}`}>
      <td className="px-4 py-3 font-mono text-(--text-primary)">{row.tld}</td>
      <td className="px-4 py-3">
        {isEditing ? (
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="—"
            min={0}
            className="w-28 rounded-lg border border-(--border-color) bg-white/10 px-3 py-1 text-sm text-(--text-primary) placeholder:text-(--text-secondary) focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        ) : (
          <span className="text-(--text-primary)">R{row.priceRands ?? "—"}</span>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-(--text-secondary)">
        {row.isActive ? "Active" : "Inactive"}
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                className="btn-metallic px-3 py-1 text-xs disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Spinner className="w-3.5 h-3.5" /> Saving…
                  </span>
                ) : (
                  "Save"
                )}
              </button>
              <button
                type="button"
                onClick={cancel}
                disabled={saving}
                className="btn-glass px-3 py-1 text-xs disabled:opacity-60"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={startEdit} className="btn-glass px-3 py-1 text-xs">
                Edit
              </button>
              <button
                type="button"
                onClick={toggleActive}
                disabled={toggling}
                className="px-3 py-1 text-xs rounded-lg border border-(--border-color) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-60"
              >
                {toggling ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Spinner className="w-3.5 h-3.5" /> Working…
                  </span>
                ) : row.isActive ? (
                  "Deactivate"
                ) : (
                  "Reactivate"
                )}
              </button>
              {confirmingDelete ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="text-xs text-red-400">Really?</span>
                  <button
                    type="button"
                    onClick={remove}
                    disabled={deleting}
                    className="px-3 py-1 text-xs rounded-lg border border-red-400/50 text-red-400 hover:bg-red-400/10 disabled:opacity-60"
                  >
                    {deleting ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Spinner className="w-3.5 h-3.5" /> Deleting…
                      </span>
                    ) : (
                      "Delete"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={deleting}
                    className="px-3 py-1 text-xs rounded-lg border border-(--border-color) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-60"
                  >
                    Keep
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="px-3 py-1 text-xs rounded-lg border border-red-400/30 text-red-400/80 hover:text-red-400 hover:border-red-400/50"
                >
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

function AddTldForm() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [tld, setTld] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function close() {
    setOpen(false);
    setTld("");
    setPrice("");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const trimmedPrice = price.trim();
      const res = await fetch("/api/admin/pricing/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tld,
          priceRands: trimmedPrice === "" ? null : Number(trimmedPrice),
        }),
      });

      if (res.status === 201) {
        toast.success("TLD created.");
        close();
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields?.tld) {
        setError(data.fields.tld[0]);
        toast.error("Please fix the highlighted field.");
      } else {
        const msg = data.error ?? "Failed to create TLD.";
        setError(msg);
        toast.error(msg);
      }
    } catch {
      const msg = "Couldn't reach the server. Check your connection and try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-glass px-4 py-2 text-sm">
        + Add TLD
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Add TLD"
      className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5"
    >
      <h3 className="text-sm font-semibold text-(--text-primary) mb-4">Add TLD</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="new-tld" className="block text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            TLD
          </label>
          <input
            id="new-tld"
            type="text"
            required
            value={tld}
            onChange={(e) => setTld(e.target.value)}
            placeholder=".co.za"
            className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) placeholder:text-(--text-secondary) focus:outline-none focus:ring-1 focus:ring-white/30"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="new-tld-price" className="block text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
            Price (R/yr, optional)
          </label>
          <input
            id="new-tld-price"
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="—"
            className="w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) placeholder:text-(--text-secondary) focus:outline-none focus:ring-1 focus:ring-white/30"
          />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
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

interface DomainPricesTableProps {
  rows: DomainPriceAdminRow[];
}

export function DomainPricesTable({ rows }: DomainPricesTableProps) {
  return (
    <div className="space-y-4">
      <AddTldForm />
      {rows.length === 0 ? (
        <p className="text-sm text-(--text-secondary)">No domain prices yet — add one above.</p>
      ) : (
        <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-(--border-color)">
                <th className="px-4 py-3 text-left text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
                  TLD
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
                  Price (R/yr)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-(--text-secondary) uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <DomainRow key={row.tld} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
