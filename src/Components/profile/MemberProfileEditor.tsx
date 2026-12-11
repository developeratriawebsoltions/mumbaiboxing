"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock3, Pencil, X } from "lucide-react";

export type MemberProfileField = {
  key: string;
  label: string;
  value: string;
  type?: "text" | "date" | "textarea";
};

type Props = {
  roleLabel: string;
  fields: MemberProfileField[];
  onImmediateSave: (changes: Record<string, string>) => void;
};

export default function MemberProfileEditor({
  roleLabel,
  fields,
  onImmediateSave,
}: Props) {
  const [profileEditCount, setProfileEditCount] = useState<number | null>(null);
  const [pending, setPending] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/profile-changes", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || "Could not load profile edit status.");
        }
        if (active) {
          setProfileEditCount(data.profileEditCount);
          setPending(Boolean(data.pendingProfileChange));
        }
      })
      .catch((statusError: unknown) => {
        if (active) {
          setError(
            statusError instanceof Error
              ? statusError.message
              : "Could not load profile edit status.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function openEditor() {
    setForm(Object.fromEntries(fields.map((field) => [field.key, field.value])));
    setError("");
    setMessage("");
    setIsOpen(true);
  }

  async function saveProfile() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/profile-changes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: form }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Could not save profile changes.");
      }

      if (data.pendingApproval) {
        setPending(true);
        setMessage("Your profile change was submitted for admin approval.");
      } else {
        setProfileEditCount(1);
        onImmediateSave(form);
        setMessage("Your profile has been updated.");
      }
      setIsOpen(false);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save profile changes.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      {pending && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Clock3 size={17} className="mt-0.5 shrink-0" />
          <span>A profile change is awaiting admin approval. You can edit again after it has been reviewed.</span>
        </div>
      )}
      {error && !isOpen && (
        <p role="alert" className="flex items-center gap-2 text-sm text-red-700">
          <AlertCircle size={16} /> {error}
        </p>
      )}
      {message && (
        <p role="status" className="flex items-center gap-2 text-sm text-emerald-700">
          <CheckCircle2 size={16} /> {message}
        </p>
      )}
      <button
        type="button"
        onClick={openEditor}
        disabled={loadingStatus || profileEditCount === null || pending}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? <Clock3 size={15} /> : <Pencil size={15} />}
        {loadingStatus ? "Loading..." : pending ? "Approval Pending" : "Edit Profile"}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="member-profile-editor-title"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target && !saving) setIsOpen(false);
          }}
        >
          <section className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-600">{roleLabel} profile</p>
                <h2 id="member-profile-editor-title" className="mt-1 text-xl font-black text-slate-900">
                  {profileEditCount ? "Request Profile Change" : "Edit Profile"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={saving}
                aria-label="Close profile editor"
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </header>

            <div className="grid max-h-[65vh] gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
              {fields.map((field) => (
                <label key={field.key} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
                    {field.label}
                  </span>
                  {field.type === "textarea" ? (
                    <textarea
                      rows={3}
                      value={form[field.key] || ""}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, [field.key]: event.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                    />
                  ) : (
                    <input
                      type={field.type || "text"}
                      value={form[field.key] || ""}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, [field.key]: event.target.value }))
                      }
                      required={field.key === "name"}
                      className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                    />
                  )}
                </label>
              ))}
            </div>

            {profileEditCount ? (
              <p className="px-5 pb-4 text-xs leading-5 text-slate-500 sm:px-6">
                This change will be applied only after an administrator approves it.
              </p>
            ) : (
              <p className="px-5 pb-4 text-xs leading-5 text-slate-500 sm:px-6">
                Your first profile update is applied immediately. Later updates require admin approval.
              </p>
            )}

            {error && (
              <p role="alert" className="mx-5 mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:mx-6">
                {error}
              </p>
            )}

            <footer className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={saving}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void saveProfile()}
                disabled={saving || !form.name?.trim()}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving
                  ? "Saving..."
                  : profileEditCount
                    ? "Submit for Approval"
                    : "Save Changes"}
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
