"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import type { BankOption } from "@/lib/business-settings";

interface BankingCardProps {
  bankOptions: BankOption[];
}

function blankOption(): BankOption {
  return { accountName: "", bank: "", accountNumber: "", branchCode: "" };
}

function isBlank(o: BankOption): boolean {
  return (
    o.accountName.trim() === "" &&
    o.bank.trim() === "" &&
    o.accountNumber.trim() === "" &&
    o.branchCode.trim() === ""
  );
}

const labelCls =
  "block text-xs font-medium text-(--text-secondary) uppercase tracking-wide";
const inputCls =
  "w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30";

const FIELD_DEFS: { key: keyof BankOption; label: string }[] = [
  { key: "accountName", label: "Account Name" },
  { key: "bank", label: "Bank" },
  { key: "accountNumber", label: "Account Number" },
  { key: "branchCode", label: "Branch Code" },
];

export function BankingCard(props: BankingCardProps) {
  const router = useRouter();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [options, setOptions] = useState<BankOption[]>(() =>
    props.bankOptions.map((o) => ({ ...o }))
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEdit() {
    setOptions(props.bankOptions.map((o) => ({ ...o })));
    setError(null);
    setIsEditing(true);
  }

  function cancel() {
    setOptions(props.bankOptions.map((o) => ({ ...o })));
    setError(null);
    setIsEditing(false);
  }

  function updateOption(index: number, key: keyof BankOption, value: string) {
    setOptions((prev) =>
      prev.map((o, i) => (i === index ? { ...o, [key]: value } : o))
    );
  }

  function addOption() {
    setOptions((prev) => [...prev, blankOption()]);
  }

  function removeOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const cleaned = options
        .filter((o) => !isBlank(o))
        .map((o) => ({
          accountName: o.accountName.trim(),
          bank: o.bank.trim(),
          accountNumber: o.accountNumber.trim(),
          branchCode: o.branchCode.trim(),
        }));

      if (cleaned.length === 0) {
        setError("Add at least one bank option with all four fields filled.");
        setSaving(false);
        return;
      }

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bankOptions: cleaned }),
      });
      if (res.ok) {
        toast.success("Banking details saved.");
        setIsEditing(false);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) {
        const msg =
          data.fields?.bankOptions?.[0] ??
          "Each bank option needs all four fields filled.";
        setError(msg);
        toast.error("Please fix the bank options.");
      } else {
        toast.error(data.error ?? "Save failed — check the fields and try again.");
      }
    } catch {
      toast.error("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  if (isEditing) {
    return (
      <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-(--text-primary)">Banking Details</h2>
          <button
            type="button"
            onClick={addOption}
            className="btn-glass px-3 py-1.5 text-sm"
          >
            + Add option
          </button>
        </div>
        <p className="text-xs text-(--text-secondary)">
          Printed on invoice PDFs. Add any number of accounts — they render side by side
          in the invoice footer.
        </p>

        {options.length === 0 && (
          <p className="text-sm text-(--text-secondary)">
            No bank options — add at least one.
          </p>
        )}

        {options.map((opt, index) => (
          <div
            key={index}
            className="rounded-lg border border-(--border-color) p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-(--text-secondary) uppercase tracking-wide">
                Option {index + 1}
              </span>
              <button
                type="button"
                onClick={() => removeOption(index)}
                className="text-xs text-red-400/80 hover:text-red-400 underline"
              >
                Remove option
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FIELD_DEFS.map((def) => (
                <div key={def.key} className="space-y-1">
                  <label
                    htmlFor={`bank-${index}-${def.key}`}
                    className={labelCls}
                  >
                    {def.label}
                  </label>
                  <input
                    id={`bank-${index}-${def.key}`}
                    type="text"
                    value={opt[def.key]}
                    onChange={(e) => updateOption(index, def.key, e.target.value)}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {error && <p className="text-xs text-red-400">{error}</p>}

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
    <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-(--text-primary)">Banking Details</h2>
        <button type="button" onClick={startEdit} className="btn-glass px-4 py-1.5 text-sm">
          Edit
        </button>
      </div>
      <p className="text-xs text-(--text-secondary)">
        Printed on invoice PDFs (EFT payment details).
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {props.bankOptions.map((opt, index) => (
          <div
            key={index}
            className="rounded-lg border border-(--border-color) p-4 space-y-2"
          >
            <span className="text-xs font-semibold text-(--text-secondary) uppercase tracking-wide">
              Option {index + 1}
            </span>
            <dl className="text-sm space-y-1">
              {FIELD_DEFS.map((def) => (
                <div key={def.key} className="flex justify-between gap-3">
                  <dt className="text-(--text-secondary)">{def.label}</dt>
                  <dd className="text-(--text-primary) text-right">{opt[def.key]}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
