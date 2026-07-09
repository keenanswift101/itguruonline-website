"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";

interface NotificationsCardProps {
  reminderRecipientEmail: string;
  bccCopyAddress: string;
  contactEmail: string;
  enquiryStaleDays: number;
  invoiceOverdueReminderDays: number;
}

interface Fields {
  reminderRecipientEmail: string;
  bccCopyAddress: string;
  contactEmail: string;
  enquiryStaleDays: string;
  invoiceOverdueReminderDays: string;
}

function toFields(p: NotificationsCardProps): Fields {
  return {
    reminderRecipientEmail: p.reminderRecipientEmail,
    bccCopyAddress: p.bccCopyAddress,
    contactEmail: p.contactEmail,
    enquiryStaleDays: String(p.enquiryStaleDays),
    invoiceOverdueReminderDays: String(p.invoiceOverdueReminderDays),
  };
}

const labelCls =
  "block text-xs font-medium text-(--text-secondary) uppercase tracking-wide";
const inputCls =
  "w-full rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30";

export function NotificationsCard(props: NotificationsCardProps) {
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
        body: JSON.stringify({
          reminderRecipientEmail: fields.reminderRecipientEmail,
          bccCopyAddress: fields.bccCopyAddress,
          contactEmail: fields.contactEmail,
          enquiryStaleDays: Number(fields.enquiryStaleDays),
          invoiceOverdueReminderDays: Number(fields.invoiceOverdueReminderDays),
        }),
      });
      if (res.ok) {
        toast.success("Notifications saved.");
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
        <h2 className="text-lg font-semibold text-(--text-primary)">Notifications</h2>

        <div className="space-y-1">
          <label htmlFor="notif-reminder" className={labelCls}>
            Reminder recipient email
          </label>
          <input
            id="notif-reminder"
            type="email"
            value={fields.reminderRecipientEmail}
            onChange={(e) =>
              setFields((f) => ({ ...f, reminderRecipientEmail: e.target.value }))
            }
            className={inputCls}
          />
          {errors.reminderRecipientEmail && (
            <p className="text-xs text-red-400">{errors.reminderRecipientEmail[0]}</p>
          )}
          <p className="text-xs text-(--text-secondary)">
            Where enquiry &amp; invoice reminder emails are sent.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="notif-bcc" className={labelCls}>
            BCC copy address
          </label>
          <input
            id="notif-bcc"
            type="text"
            value={fields.bccCopyAddress}
            onChange={(e) => setFields((f) => ({ ...f, bccCopyAddress: e.target.value }))}
            className={inputCls}
            placeholder='email address, or "off" to disable'
          />
          {errors.bccCopyAddress && (
            <p className="text-xs text-red-400">{errors.bccCopyAddress[0]}</p>
          )}
          <p className="text-xs text-(--text-secondary)">
            Every outgoing email is BCC&apos;d here. Enter <code>off</code> to disable.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="notif-contact" className={labelCls}>
            Contact email
          </label>
          <input
            id="notif-contact"
            type="email"
            value={fields.contactEmail}
            onChange={(e) => setFields((f) => ({ ...f, contactEmail: e.target.value }))}
            className={inputCls}
          />
          {errors.contactEmail && (
            <p className="text-xs text-red-400">{errors.contactEmail[0]}</p>
          )}
          <p className="text-xs text-(--text-secondary)">
            Used in notification emails sent to the admin.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="space-y-1">
            <label htmlFor="notif-stale" className={labelCls}>
              Stale-enquiry days
            </label>
            <input
              id="notif-stale"
              type="number"
              min={1}
              value={fields.enquiryStaleDays}
              onChange={(e) =>
                setFields((f) => ({ ...f, enquiryStaleDays: e.target.value }))
              }
              className="w-28 rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
            />
            {errors.enquiryStaleDays && (
              <p className="text-xs text-red-400">{errors.enquiryStaleDays[0]}</p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="notif-overdue" className={labelCls}>
              Overdue-invoice reminder days
            </label>
            <input
              id="notif-overdue"
              type="number"
              min={1}
              value={fields.invoiceOverdueReminderDays}
              onChange={(e) =>
                setFields((f) => ({
                  ...f,
                  invoiceOverdueReminderDays: e.target.value,
                }))
              }
              className="w-28 rounded-lg border border-(--border-color) bg-white/10 px-3 py-1.5 text-sm text-(--text-primary) focus:outline-none focus:ring-1 focus:ring-white/30"
            />
            {errors.invoiceOverdueReminderDays && (
              <p className="text-xs text-red-400">
                {errors.invoiceOverdueReminderDays[0]}
              </p>
            )}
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
    <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-(--text-primary)">Notifications</h2>
        <button type="button" onClick={startEdit} className="btn-glass px-4 py-1.5 text-sm">
          Edit
        </button>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Reminder recipient
          </dt>
          <dd className="text-(--text-primary)">{props.reminderRecipientEmail}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            BCC copy address
          </dt>
          <dd className="text-(--text-primary)">{props.bccCopyAddress}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Contact email
          </dt>
          <dd className="text-(--text-primary)">{props.contactEmail}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Stale-enquiry days
          </dt>
          <dd className="text-(--text-primary)">{props.enquiryStaleDays}</dd>
        </div>
        <div>
          <dt className="text-xs text-(--text-secondary) uppercase tracking-wide">
            Overdue-invoice reminder days
          </dt>
          <dd className="text-(--text-primary)">{props.invoiceOverdueReminderDays}</dd>
        </div>
      </dl>
    </div>
  );
}
