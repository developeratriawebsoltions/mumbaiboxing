"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Mail, Send, Users } from "lucide-react";
import DashboardLayout from "@/Components/layout/DashboardLayout";

const audiences = [
  { role: "boxer", label: "Boxers" },
  { role: "coach", label: "Coaches" },
  { role: "referee_judge", label: "Referees / Judges" },
  { role: "academy", label: "Academies" },
] as const;

type AudienceRole = (typeof audiences)[number]["role"];
type AudienceCounts = Record<AudienceRole, number>;

const emptyCounts: AudienceCounts = {
  boxer: 0,
  coach: 0,
  referee_judge: 0,
  academy: 0,
};

export default function AssociationBroadcastPage() {
  const [counts, setCounts] = useState(emptyCounts);
  const [selectedAudiences, setSelectedAudiences] = useState<AudienceRole[]>([]);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loadingCounts, setLoadingCounts] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCounts() {
      try {
        const response = await fetch("/api/association/broadcast", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.error || "Unable to load active member counts.");
        }
        if (!controller.signal.aborted) setCounts(data.counts);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load active member counts."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoadingCounts(false);
      }
    }

    void loadCounts();
    return () => controller.abort();
  }, []);

  const recipientCount = selectedAudiences.reduce(
    (total, role) => total + counts[role],
    0
  );

  function toggleAudience(role: AudienceRole) {
    setSelectedAudiences((current) =>
      current.includes(role)
        ? current.filter((selected) => selected !== role)
        : [...current, role]
    );
    setError("");
    setSuccess("");
  }

  async function sendBroadcast(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);

    try {
      const response = await fetch("/api/association/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audiences: selectedAudiences,
          subject,
          message,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        const partialDelivery =
          data.sentCount !== undefined
            ? ` ${data.sentCount} delivered; ${data.remainingCount} remaining.`
            : "";
        throw new Error(
          `${data.error || "Unable to send broadcast."}${partialDelivery}`
        );
      }

      setSuccess(data.message || `Broadcast sent to ${data.sentCount} active members.`);
      setSubject("");
      setMessage("");
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Unable to send broadcast."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <DashboardLayout>
      <main className="mx-auto w-full max-w-5xl space-y-6 pb-12 text-[#07172c]">
        <header className="rounded-3xl bg-[#07172c] px-6 py-8 text-white sm:px-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-600">
              <Mail className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-300">
                Association Communications
              </p>
              <h1 className="mt-1 text-3xl font-black">Broadcast Email</h1>
            </div>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-slate-300">
            Send an announcement to active boxers, coaches, referees / judges,
            and academies. Recipient addresses are hidden from other recipients.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <form
          onSubmit={sendBroadcast}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <fieldset>
            <legend className="text-sm font-extrabold text-[#07172c]">
              Select recipient groups
            </legend>
            <p className="mt-1 text-xs text-slate-500">
              Only active member accounts are included.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {audiences.map(({ role, label }) => (
                <label
                  key={role}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition ${
                    selectedAudiences.includes(role)
                      ? "border-red-300 bg-red-50/60"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedAudiences.includes(role)}
                      onChange={() => toggleAudience(role)}
                      className="h-4 w-4 accent-red-600"
                    />
                    <span className="text-sm font-semibold text-slate-800">
                      {label}
                    </span>
                  </span>
                  <span className="text-xs font-bold text-slate-500">
                    {loadingCounts ? "…" : counts[role].toLocaleString("en-IN")}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <Users className="h-4 w-4 text-red-600" />
            Estimated active recipients:
            <strong className="text-[#07172c]">
              {loadingCounts ? "…" : recipientCount.toLocaleString("en-IN")}
            </strong>
          </div>

          <div>
            <label
              htmlFor="broadcast-subject"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Subject
            </label>
            <input
              id="broadcast-subject"
              required
              maxLength={180}
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="h-12 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              placeholder="Announcement subject"
            />
          </div>

          <div>
            <label
              htmlFor="broadcast-message"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Message
            </label>
            <textarea
              id="broadcast-message"
              required
              maxLength={10000}
              rows={9}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              placeholder="Write the announcement..."
            />
            <p className="mt-1 text-right text-xs text-slate-400">
              {message.length.toLocaleString("en-IN")} / 10,000
            </p>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={sending || selectedAudiences.length === 0}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending…" : "Send Broadcast"}
            </button>
          </div>
        </form>
      </main>
    </DashboardLayout>
  );
}
