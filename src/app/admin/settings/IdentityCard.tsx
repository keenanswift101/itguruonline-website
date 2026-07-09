"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import type { BusinessIdentity } from "@/lib/business-settings";

interface IdentityCardProps {
  identity: BusinessIdentity;
  fromEmail: string;
}

interface Fields {
  companyName: string;
  addressText: string;
  email: string;
  phone: string;
  website: string;
  fromEmail: string;
}

function toFields(p: IdentityCardProps): Fields {
  return {
    companyName: p.identity.companyName,
    addressText: p.identity.addressLines.join("\n"),
    email: p.identity.email,
    phone: p.identity.phone,
    website: p.identity.website,
    fromEmail: p.fromEmail,
  };
}

const labelCls =
  "block text-xs font-medium text-(--text-secondary) uppercase tracking-wide";
const inputCls =
  "w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30";

export function IdentityCard(props: IdentityCardProps) {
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
      const addressLines = fields.addressText
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identity: {
            companyName: fields.companyName,
            addressLines,
            email: fields.email,
            phone: fields.phone,
            website: fields.website,
          },
          fromEmail: fields.fromEmail,
        }),
      });
      if (res.ok) {
        toast.success("Business identity saved.");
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
        <h2 className="text-lg font-semibold text-(--text-primary)">Business Identity</h2>

        <div className="space-y-1">
          <label htmlFor="id-company" className={labelCls}>
            Company name
          </label>
          <input
            id="id-company"
            type="text"
            value={fields.companyName}
            onChange={(e) => setFields((f) => ({ ...f, companyName: e.target.value }))}
            className={inputCls}
          />
          {errors.companyName && (
            <p className="text-xs text-red-400">{errors.companyName[0]}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="id-address" className={labelCls}>
            Address lines (one per line)
          </label>
          <textarea
            id="id-address"
            rows={3}
            value={fields.addressText}
            onChange={(e) => setFields((f) => ({ ...f, addressText: e.target.value }))}
            className={`${inputCls} resize-y`}
          />
          {errors.addressLines && (
            <p className="text-xs text-red-400">{errors.addressLines[0]}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-48 space-y-1">
            <label htmlFor="id-email" className={labelCls}>
              Email
            </label>
            <input
              id="id-email"
              type="email"
              value={fields.email}
              onChange={(e) => setFields((f) => ({ ...f, email: e.target.value }))}
              className={inputCls}
            />
            {errors.email && <p className="text-xs text-red-400">{errors.email[0]}</p>}
          </div>
          <div className="flex-1 min-w-48 space-y-1">
            <label htmlFor="id-phone" className={labelCls}>
              Phone
            </label>
            <input
              id="id-phone"
              type="text"
              value={fields.phone}
              onChange={(e) => setFields((f) => ({ ...f, phone: e.target.value }))}
              className={inputCls}
            />
            {errors.phone && <p className="text-xs text-red-400">{errors.phone[0]}</p>}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="id-website" className={labelCls}>
            Website
          </label>
          <input
            id="id-website"
            type="text"
            value={fields.website}
            onChange={(e) => setFields((f) => ({ ...f, website: e.target.value }))}
            className={inputCls}
          />
          {errors.website && <p className="text-xs text-red-400">{errors.website[0]}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="id-from" className={labelCls}>
            Email From-address
          </label>
          <input
            id="id-from"
            type="text"
            value={fields.fromEmail}
            onChange={(e) => setFields((f) => ({ ...f, fromEmail: e.target.value }))}
            className={inputCls}
            placeholder="IT-Guru Online <info@it-guru.co.za>"
          />
          {errors.fromEmail && (
            <p className="text-xs text-red-400">{errors.fromEmail[0]}</p>
          )}
          <p className="text-xs text-(--text-secondary)">
            Any display name allowed, but the address must be on the{" "}
            <code>it-guru.co.za</code> sending domain.
          </p>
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
    <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-(--text-primary)">Business Identity</h2>
        <button type="button" onClick={startEdit} className="btn-glass px-4 py-1.5 text-sm">
          Edit
        </button>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Company name
          </dt>
          <dd className="text-(--text-primary)">{props.identity.companyName}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Address
          </dt>
          <dd className="text-(--text-primary) whitespace-pre-wrap">
            {props.identity.addressLines.join("\n")}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">Email</dt>
          <dd className="text-(--text-primary)">{props.identity.email}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">Phone</dt>
          <dd className="text-(--text-primary)">{props.identity.phone}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Website
          </dt>
          <dd className="text-(--text-primary)">{props.identity.website}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Email From-address
          </dt>
          <dd className="text-(--text-primary)">{props.fromEmail}</dd>
        </div>
      </dl>
    </div>
  );
}
