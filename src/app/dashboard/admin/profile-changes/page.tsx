"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  UserRound,
  XCircle,
} from "lucide-react";
import DashboardLayout from "@/Components/layout/DashboardLayout";

type ProfileChangeRequest = {
  id: number;
  name: string;
  dob: string | null;
  weight: string | null;
  ageGroup: string | null;
  requestedAt: string;
  boxer: {
    id: number;
    name: string;
    dob: string | null;
    weight: string | null;
    ageGroup: string | null;
    user: {
      email: string;
      membershipId: string | null;
    };
  };
};

function formatDate(value: string | null) {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function Value({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "—"}</p>
    </div>
  );
}

export default function ProfileChangesPage() {
  const [requests, setRequests] = useState<ProfileChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchRequests = useCallback(async () => {
    const response = await fetch("/api/admin/profile-changes", {
      cache: "no-store",
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error || "Failed to load requests.");
    return Array.isArray(data.requests) ? data.requests as ProfileChangeRequest[] : [];
  }, []);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRequests(await fetchRequests());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requests.");
    } finally {
      setLoading(false);
    }
  }, [fetchRequests]);

  useEffect(() => {
    let active = true;
    async function loadInitialRequests() {
      try {
        const result = await fetchRequests();
        if (active) setRequests(result);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Failed to load requests.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitialRequests();
    return () => {
      active = false;
    };
  }, [fetchRequests]);

  const review = async (request: ProfileChangeRequest, action: "APPROVE" | "REJECT") => {
    if (action === "REJECT" && !rejectionReason.trim()) {
      setError("Enter a reason before rejecting this request.");
      return;
    }

    setProcessingId(request.id);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/admin/profile-changes/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          rejectionReason: action === "REJECT" ? rejectionReason.trim() : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Unable to review request.");

      setRequests((current) => current.filter((item) => item.id !== request.id));
      setRejectingId(null);
      setRejectionReason("");
      setSuccess(
        action === "APPROVE"
          ? `Profile change approved for ${request.boxer.name}.`
          : `Profile change rejected for ${request.boxer.name}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to review request.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DashboardLayout role="admin">
      <main className="min-h-screen bg-[#f7f8fa] px-3 py-5 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-red-600">Administration</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-[#0b1729]">Profile Change Requests</h1>
              <p className="mt-2 text-sm text-slate-500">Review boxer profile updates before they are applied to the profile and certificates.</p>
            </div>
            <button
              type="button"
              onClick={() => void loadRequests()}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </header>

          {error && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle size={17} /> {error}
            </div>
          )}
          {success && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <CheckCircle2 size={17} /> {success}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Loading profile change requests…
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <CheckCircle2 className="mx-auto text-emerald-500" size={34} />
              <h2 className="mt-3 text-lg font-bold text-slate-800">No pending requests</h2>
              <p className="mt-1 text-sm text-slate-500">New boxer profile changes will appear here for review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <article key={request.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                        <UserRound size={21} />
                      </span>
                      <div className="min-w-0">
                        <h2 className="break-words font-bold text-slate-900">{request.boxer.name}</h2>
                        <p className="break-all text-xs text-slate-500">{request.boxer.user.email} · {request.boxer.user.membershipId || "No membership ID"}</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                      <Clock3 size={14} /> Requested {formatDate(request.requestedAt)}
                    </span>
                  </div>

                  <div className="grid gap-4 p-5 lg:grid-cols-2">
                    <section>
                      <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Current profile</h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Value label="Full name" value={request.boxer.name} />
                        <Value label="Date of birth" value={formatDate(request.boxer.dob)} />
                        <Value label="Weight category" value={request.boxer.weight || "—"} />
                        <Value label="Age group" value={request.boxer.ageGroup || "—"} />
                      </div>
                    </section>
                    <section>
                      <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-red-600">Requested profile</h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Value label="Full name" value={request.name} />
                        <Value label="Date of birth" value={formatDate(request.dob)} />
                        <Value label="Weight category" value={request.weight || "—"} />
                        <Value label="Age group" value={request.ageGroup || "—"} />
                      </div>
                    </section>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                    {rejectingId === request.id ? (
                      <div className="flex w-full flex-col gap-3 sm:flex-row">
                        <input
                          value={rejectionReason}
                          onChange={(event) => setRejectionReason(event.target.value)}
                          aria-label="Reason for rejection"
                          placeholder="Reason for rejection"
                          className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                        />
                        <button
                          type="button"
                          onClick={() => void review(request, "REJECT")}
                          disabled={processingId === request.id}
                          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <XCircle size={16} /> Confirm rejection
                        </button>
                        <button
                          type="button"
                          onClick={() => { setRejectingId(null); setRejectionReason(""); }}
                          className="h-10 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => { setRejectingId(request.id); setError(""); }}
                          disabled={processingId === request.id}
                          className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-200 bg-white px-4 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle size={16} /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => void review(request, "APPROVE")}
                          disabled={processingId === request.id}
                          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={16} /> Approve profile change
                        </button>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </DashboardLayout>
  );
}
