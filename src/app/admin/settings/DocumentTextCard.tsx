"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";

interface DocumentTextCardProps {
  invoiceNotes: string;
  invoiceThanksLine: string;
  quotationValidityLine: string;
  quotationTermsLine: string;
  quotationThanksLine: string;
  hostingSetupFeeNote: string;
}

type Fields = DocumentTextCardProps;

function toFields(p: DocumentTextCardProps): Fields {
  return {
    invoiceNotes: p.invoiceNotes,
    invoiceThanksLine: p.invoiceThanksLine,
    quotationValidityLine: p.quotationValidityLine,
    quotationTermsLine: p.quotationTermsLine,
    quotationThanksLine: p.quotationThanksLine,
    hostingSetupFeeNote: p.hostingSetupFeeNote,
  };
}

const labelCls =
  "block text-xs font-medium text-(--text-secondary) uppercase tracking-wide";
const textareaCls =
  "w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30 resize-y";

const FIELD_META: {
  key: keyof Fields;
  label: string;
  help: string;
  rows: number;
}[] = [
  {
    key: "invoiceNotes",
    label: "Invoice notes",
    help: "Free-text notes printed on invoice PDFs (leave blank for none).",
    rows: 3,
  },
  {
    key: "invoiceThanksLine",
    label: "Invoice thank-you line",
    help: "Closing line on invoice PDFs.",
    rows: 2,
  },
  {
    key: "quotationValidityLine",
    label: "Quotation validity line",
    help: "Use {validUntil} where the expiry date should appear.",
    rows: 2,
  },
  {
    key: "quotationTermsLine",
    label: "Quotation terms line",
    help: "Terms note printed on quotation PDFs.",
    rows: 2,
  },
  {
    key: "quotationThanksLine",
    label: "Quotation thank-you line",
    help: "Closing line on quotation PDFs.",
    rows: 2,
  },
  {
    key: "hostingSetupFeeNote",
    label: "Hosting setup-fee note",
    help: "Shown alongside hosting package prices in the registration wizard.",
    rows: 3,
  },
];

export function DocumentTextCard(props: DocumentTextCardProps) {
  const router = useRouter();
  const toast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [fields, setFields] = useState<Fields>(() => toFields(props));
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  function startEdit() {
    setFields(toFields(props));
    setErrors({});
    setIsEditing(true);
  }

  function cancel() {
    setFields(toFields(props));
    setErrors({});
    setIsEditing(false);
  }

  async function save() {
    setSaving(true);
    setErrors({});
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (res.ok) {
        toast.success("Document text saved.");
        setIsEditing(false);
        router.refresh();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.fields) {
        setErrors(data.fields as Record<string, string[]>);
        toast.error("Please fix the highlighted fields.");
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
        <h2 className="text-lg font-semibold text-(--text-primary)">Document Text</h2>

        {FIELD_META.map((meta) => (
          <div key={meta.key} className="space-y-1">
            <label htmlFor={`doc-${meta.key}`} className={labelCls}>
              {meta.label}
            </label>
            <textarea
              id={`doc-${meta.key}`}
              rows={meta.rows}
              value={fields[meta.key]}
              onChange={(e) =>
                setFields((f) => ({ ...f, [meta.key]: e.target.value }))
              }
              className={textareaCls}
            />
            {errors[meta.key] && (
              <p className="text-xs text-red-400">{errors[meta.key][0]}</p>
            )}
            <p className="text-xs text-(--text-secondary)">{meta.help}</p>
          </div>
        ))}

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
        <h2 className="text-lg font-semibold text-(--text-primary)">Document Text</h2>
        <button type="button" onClick={startEdit} className="btn-glass px-4 py-1.5 text-sm">
          Edit
        </button>
      </div>
      <dl className="space-y-3 text-sm">
        {FIELD_META.map((meta) => (
          <div key={meta.key}>
            <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
              {meta.label}
            </dt>
            <dd className="text-(--text-primary) whitespace-pre-wrap">
              {props[meta.key] || (
                <span className="text-(--text-secondary) italic">— not set —</span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
