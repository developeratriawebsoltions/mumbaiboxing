"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/Components/layout/DashboardLayout";
import { useRole } from "@/hooks/useRole";
import { CheckCircle2, Clock3, FileText, RefreshCw, ShieldCheck, Trophy, XCircle } from "lucide-react";

type TournamentRecord = {
  id: number;
  tournamentName: string;
  tournamentDate: string | null;
  location: string | null;
  tournamentType: string | null;
  weightCategory: string | null;
  result: string | null;
  medal: string | null;
  position: number | null;
  coachName: string | null;
  notes: string | null;
  documentName: string | null;
  createdAt: string;
  boxer: {
    name: string;
    weight: string | null;
    weightCategory: string | null;
    user: { membershipId: string | null };
  };
};

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Date not provided";

async function fetchTournamentRecords(): Promise<TournamentRecord[]> {
  const response = await fetch("/api/tournament-history/academy-review", {
      cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to load records.");
  }
  return Array.isArray(data.history) ? data.history : [];
}

export default function TournamentVerificationPage() {
  const role = useRole();
  const [records, setRecords] = useState<TournamentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRecords = useCallback(async () => {
    try {
      const history = await fetchTournamentRecords();
      setError("");
      setRecords(history);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Failed to load records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchTournamentRecords()
      .then((history) => {
        if (active) {
          setError("");
          setRecords(history);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Failed to load records."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function refreshRecords() {
    setRefreshing(true);
    try {
      await loadRecords();
    } finally {
      setRefreshing(false);
    }
  }

  async function reviewRecord(
    record: TournamentRecord,
    action: "VERIFY" | "REJECT"
  ) {
    if (action === "REJECT" && !rejectionReason.trim()) {
      setError("Enter a reason before rejecting this record.");
      return;
    }

    setProcessingId(record.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/tournament-history/academy-review", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          historyId: record.id,
          action,
          rejectionReason: rejectionReason.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to update this record.");
      }

      setRejectingId(null);
      setRejectionReason("");
      setSuccess(data.message);
      await loadRecords();
    } catch (reviewError) {
      setError(
        reviewError instanceof Error
          ? reviewError.message
          : "Unable to update this record."
      );
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <DashboardLayout role={role || undefined}>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:py-10">
        <header className="flex flex-col justify-between gap-4 rounded-3xl bg-[#07172c] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-red-300">
              <ShieldCheck size={16} /> Academy / Coach Verification
            </p>
            <h1 className="mt-3 text-3xl font-black">Tournament results</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Check each boxer&apos;s result and supporting proof. Verified
              records go to the association for final approval before ranking
              points are awarded.
            </p>
          </div>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refreshRecords()}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/20 px-4 py-3 text-sm font-bold hover:bg-white/10 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
            {success}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-extrabold">Awaiting verification</h2>
              <p className="mt-1 text-xs text-slate-500">
                Review results submitted by boxers in your academy.
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
              {records.length} pending
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm font-semibold text-slate-500">
              <Clock3 size={17} className="animate-pulse" /> Loading submissions...
            </div>
          ) : records.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <h3 className="mt-3 font-bold">You&apos;re all caught up</h3>
              <p className="mt-1 text-sm text-slate-500">
                New boxer tournament results will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {records.map((record) => (
                <article key={record.id} className="space-y-5 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                        <Trophy size={20} />
                      </span>
                      <div className="min-w-0">
                        <h3 className="break-words font-extrabold">{record.tournamentName}</h3>
                        <p className="mt-1 text-sm text-slate-500">
                          {record.boxer.name}
                          {record.boxer.user.membershipId
                            ? ` · ${record.boxer.user.membershipId}`
                            : ""}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Event {formatDate(record.tournamentDate)}
                          {record.location ? ` · ${record.location}` : ""}
                          {` · Submitted ${formatDate(record.createdAt)}`}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                      Pending
                    </span>
                  </div>

                  <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><dt className="text-xs text-slate-500">Result</dt><dd className="mt-1 font-bold">{record.result || "—"}</dd></div>
                    <div><dt className="text-xs text-slate-500">Medal / place</dt><dd className="mt-1 font-bold">{record.medal || (record.position ? `Position ${record.position}` : "—")}</dd></div>
                    <div><dt className="text-xs text-slate-500">Event / weight</dt><dd className="mt-1 font-bold">{[record.tournamentType, record.weightCategory || record.boxer.weightCategory || record.boxer.weight].filter(Boolean).join(" · ") || "—"}</dd></div>
                    <div><dt className="text-xs text-slate-500">Coach named</dt><dd className="mt-1 font-bold">{record.coachName || "—"}</dd></div>
                  </dl>

                  {record.notes && (
                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {record.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {record.documentName ? (
                      <a
                        href={`/api/tournament-history/${record.id}/document`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-bold text-red-600 hover:underline"
                      >
                        <FileText size={16} /> View {record.documentName}
                      </a>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500">
                        No supporting document
                      </span>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={processingId !== null}
                        onClick={() => void reviewRecord(record, "VERIFY")}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 size={16} />
                        {processingId === record.id ? "Saving..." : "Verify"}
                      </button>
                      <button
                        type="button"
                        disabled={processingId !== null}
                        onClick={() => {
                          setRejectingId(rejectingId === record.id ? null : record.id);
                          setRejectionReason("");
                          setError("");
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} /> Reject
                      </button>
                    </div>
                  </div>

                  {rejectingId === record.id && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        void reviewRecord(record, "REJECT");
                      }}
                      className="space-y-3 rounded-xl border border-red-100 bg-red-50/60 p-4"
                    >
                      <label className="block text-sm font-bold text-slate-700" htmlFor={`rejection-${record.id}`}>
                        Reason for rejection
                      </label>
                      <textarea
                        id={`rejection-${record.id}`}
                        value={rejectionReason}
                        onChange={(event) => setRejectionReason(event.target.value)}
                        maxLength={1000}
                        required
                        rows={3}
                        className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm outline-none focus:border-red-400"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingId(null);
                            setRejectionReason("");
                          }}
                          className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={processingId !== null}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          Confirm rejection
                        </button>
                      </div>
                    </form>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </DashboardLayout>
  );
}
