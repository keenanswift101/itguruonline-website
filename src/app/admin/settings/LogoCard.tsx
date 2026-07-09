"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";

interface LogoCardProps {
  logoDataUri: string;
}

const MAX_BYTES = 400 * 1024;
const ACCEPTED = ["image/png", "image/jpeg"];

function readFileAsDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function LogoCard(props: LogoCardProps) {
  const router = useRouter();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const hasCustomLogo = props.logoDataUri.trim().length > 0;

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      toast.error("Logo must be a PNG or JPEG image.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Logo must be 400 KB or smaller.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      const dataUri = await readFileAsDataUri(file);
      const res = await fetch("/api/admin/settings/logo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataUri }),
      });
      if (res.ok) {
        toast.success("Logo updated.");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        const msg =
          (res.status === 422 && data.fields?.dataUri?.[0]) ||
          data.error ||
          "Upload failed — try a different image.";
        toast.error(msg);
      }
    } catch {
      toast.error("Couldn't read that file. Try a different image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function remove() {
    setRemoving(true);
    try {
      const res = await fetch("/api/admin/settings/logo", { method: "DELETE" });
      if (res.ok) {
        toast.success("Logo removed — using default.");
        setConfirmingRemove(false);
        router.refresh();
      } else {
        toast.error("Remove failed.");
        setConfirmingRemove(false);
      }
    } catch {
      toast.error("Remove failed.");
      setConfirmingRemove(false);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="rounded-xl border border-(--border-color) bg-(--bg-primary)/80 backdrop-blur-sm p-5 space-y-4">
      <h2 className="text-lg font-semibold text-(--text-primary)">Logo</h2>
      <p className="text-xs text-(--text-secondary)">
        Applies to invoice &amp; quotation PDFs only. PNG or JPEG, up to 400 KB. Emails and
        the website keep the built-in logo.
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <div className="rounded-lg border border-(--border-color) bg-white/10 p-3 w-40 h-24 flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hasCustomLogo ? props.logoDataUri : "/FullLogo_Transparent.png"}
            alt="Logo preview"
            className="max-w-full max-h-full object-contain"
          />
        </div>
        <div className="text-sm text-(--text-secondary)">
          {hasCustomLogo ? "Custom uploaded logo" : "Using default logo"}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          onChange={handleFile}
          disabled={uploading}
          className="hidden"
          id="logo-file-input"
        />
        <label
          htmlFor="logo-file-input"
          className={`btn-glass px-4 py-2 text-sm cursor-pointer ${
            uploading ? "opacity-60 pointer-events-none" : ""
          }`}
        >
          {uploading ? (
            <span className="inline-flex items-center gap-2">
              <Spinner /> Uploading…
            </span>
          ) : hasCustomLogo ? (
            "Replace logo"
          ) : (
            "Upload logo"
          )}
        </label>

        {hasCustomLogo &&
          (confirmingRemove ? (
            <span className="inline-flex items-center gap-2">
              <span className="text-xs text-red-400">Remove custom logo?</span>
              <button
                type="button"
                onClick={remove}
                disabled={removing}
                className="px-3 py-1.5 text-sm rounded-lg border border-red-400/50 text-red-400 hover:bg-red-400/10 disabled:opacity-60"
              >
                {removing ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner /> Removing…
                  </span>
                ) : (
                  "Remove"
                )}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingRemove(false)}
                disabled={removing}
                className="px-3 py-1.5 text-sm rounded-lg border border-(--border-color) text-(--text-secondary) hover:text-(--text-primary) disabled:opacity-60"
              >
                Keep
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingRemove(true)}
              className="px-4 py-2 text-sm rounded-lg border border-red-400/30 text-red-400/80 hover:text-red-400 hover:border-red-400/50"
            >
              Remove logo
            </button>
          ))}
      </div>
    </div>
  );
}
