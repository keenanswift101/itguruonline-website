"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import type { AddonDTO } from "@/lib/pricing";

interface EditableFields {
  name: string;
  description: string;
  priceRands: string;
  pricePeriod: string;
}

function toEditable(addon: AddonDTO): EditableFields {
  return {
    name: addon.name,
    description: addon.description,
    priceRands: String(addon.priceRands),
    pricePeriod: addon.pricePeriod,
  };
}

function periodSuffix(period: string): string {
  if (period === "mo") return "/month";
  if (period === "yr") return "/year";
  return "";
}

function PeriodSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) scheme-dark focus:outline-none focus:ring-1 focus:ring-white/30"
      style={{ colorScheme: "dark" }}
    >
      <option value="once" className="bg-(--bg-primary) text-(--text-primary)">
        one-off
      </option>
      <option value="mo" className="bg-(--bg-primary) text-(--text-primary)">
        per month
      </option>
      <option value="yr" className="bg-(--bg-primary) text-(--text-primary)">
        per year
      </option>
    </select>
  );
}

function AddonCard({ addon }: { addon: AddonDTO }) {
  const router = useRouter();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState<EditableFields>(() => toEditable(addon));
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function startEdit() {
    setFields(toEditable(addon));
    setIsEditing(true);
  }

  function cancel() {
    setFields(toEditable(addon));
    setIsEditing(false);
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/pricing/addons/${addon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          description: fields.description,
          priceRands: Number(fields.priceRands),
          pricePeriod: fields.pricePeriod,
        }),
      });
      if (res.ok) {
        toast.success("Add-on saved.");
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
      const res = await fetch(`/api/admin/pricing/addons/${addon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !addon.isActive }),
      });
      if (res.ok) {
        toast.success(addon.isActive ? "Deactivated." : "Reactivated.");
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
      const res = await fetch(`/api/admin/pricing/addons/${addon.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Add-on deleted.");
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
        <div className="space-y-1">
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
            <PeriodSelect
              value={fields.pricePeriod}
              onChange={(v) => setFields((f) => ({ ...f, pricePeriod: v }))}
            />
          </div>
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
        addon.isActive ? "" : "opacity-50"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-(--text-primary)">{addon.name}</h3>
        <p className="text-lg font-bold text-(--text-primary)">
          R{addon.priceRands}
          <span className="text-sm font-normal text-(--text-secondary)">
            {periodSuffix(addon.pricePeriod)}
          </span>
        </p>
      </div>

      {addon.description && (
        <p className="text-sm text-(--text-secondary)">{addon.description}</p>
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
          ) : addon.isActive ? (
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
            className="px-4 py-1.5 text-sm rounded-lg border border-red-400/30 text-red-400/80 hover:text-red-400 hover:border-red-400/50"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

const emptyNewAddon = {
  name: "",
  description: "",
  priceRands: "",
  pricePeriod: "once",
};

function AddAddonForm() {
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(emptyNewAddon);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  function close() {
    setOpen(false);
    setFields(emptyNewAddon);
    setErrors({});
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    try {
      const res = await fetch("/api/admin/pricing/addons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name,
          description: fields.description,
          priceRands: Number(fields.priceRands),
          pricePeriod: fields.pricePeriod,
        }),
      });

      if (res.status === 201) {
        toast.success("Add-on created.");
        close();
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        setErrors(data.fields as Record<string, string[]>);
        toast.error("Please fix the highlighted fields.");
      } else {
        toast.error(data.error ?? "Failed to create add-on.");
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
        + Add Add-on
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Add add-on"
      className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4"
    >
      <h3 className="text-sm font-semibold text-(--text-primary)">Add Add-on</h3>

      <div className="space-y-1">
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
          <PeriodSelect
            value={fields.pricePeriod}
            onChange={(v) => setFields((f) => ({ ...f, pricePeriod: v }))}
          />
        </div>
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

interface AddonsTableProps {
  addons: AddonDTO[];
}

export function AddonsTable({ addons }: AddonsTableProps) {
  return (
    <div className="space-y-4">
      <AddAddonForm />
      {addons.length === 0 ? (
        <p className="text-sm text-(--text-secondary)">No add-ons yet — add one above.</p>
      ) : (
        addons.map((addon) => <AddonCard key={addon.id} addon={addon} />)
      )}
    </div>
  );
}
