"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserRound,
  Building2,
  Trophy,
  FileText,
  ClipboardPenLine,
  ArrowRight,
  CheckCircle2,
  Clock3,
  AlertCircle,
  IndianRupee,
  CalendarDays,
  RefreshCw,
  Scale,
} from "lucide-react";
import DashboardLayout from "@/Components/layout/DashboardLayout";
import PageSpinner from "@/Components/ui/PageSpinner";
import { useRole } from "@/hooks/useRole";
import PendingCashPayments from "@/Components/admin/PendingCashPayments";
import { tournamentSlug } from "@/lib/tournament-url";

type DashboardData = {
  stats: {
    totalBoxers: number;
    totalCoaches: number;
    totalReferees: number;
    totalAcademies: number;
    totalTournaments: number;
    pendingProfileChanges: number;
    totalDocuments: number;
    totalCertificates: number;
    totalTournamentEntries: number;
  };

  memberships: {
    active: number;
    expired: number;
    paymentPending: number;
  };

  payments: {
    paid: number;
    pending: number;
    failed: number;
    revenue: number;
  };

  pendingDocuments: number;

  recentUsers: {
    id: number;
    email: string;
    role: string;
    registrationStatus: string;
    membershipId: string | null;
    membershipExpiry: string | null;
    createdAt: string;
  }[];

  upcomingTournaments: {
    id: number;
    name: string;
    location: string | null;
    startDate: string | null;
    endDate: string | null;
    weightClass: string | null;
    status: string;
    entryFee: number | null;
  }[];

  recentPayments: {
    id: number;
    type: string;
    amount: number;
    method: string | null;
    status: string;
    invoiceNumber: string | null;
    createdAt: string;
    boxer: { name: string } | null;
    coach: { name: string } | null;
    academy: { name: string } | null;
  }[];
};

const statCards = [
  {
    key: "totalBoxers",
    title: "Total Boxers",
    icon: Users,
    href: "/dashboard/admin/boxers",
  },
  {
    key: "totalCoaches",
    title: "Total Coaches",
    icon: UserRound,
    href: "/dashboard/admin/coaches",
  },
  {
    key: "totalReferees",
    title: "Referees & Judges",
    icon: Scale,
    href: "/dashboard/admin/referees",
  },
  {
    key: "totalAcademies",
    title: "Total Academies",
    icon: Building2,
    href: "/dashboard/admin/academies",
  },
  {
    key: "totalTournaments",
    title: "Tournaments",
    icon: Trophy,
    href: "/dashboard/admin/tournaments",
  },
] as const;

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function roleLabel(role: string) {
  switch (role) {
    case "boxer":
      return "Boxer";
    case "coach":
      return "Coach";
    case "academy":
      return "Academy";
    default:
      return role;
  }
}

function statusClasses(status: string) {
  const value = status.toLowerCase();

  if (value === "active" || value === "paid" || value === "captured") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }

  if (
    value === "pending" ||
    value === "payment_pending" ||
    value === "upcoming"
  ) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }

  if (value === "failed" || value === "expired") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  return "bg-slate-50 text-slate-600 border-slate-200";
}

function AdminDashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    const response = await fetch("/api/admin/overview", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to load dashboard");
    }

    return result as DashboardData;
  }, []);

  function loadDashboard() {
    setLoading(true);
    setError("");
    fetchDashboard()
      .then(setData)
      .catch((err) => {
        console.error(err);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load admin dashboard"
        );
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let active = true;

    fetchDashboard()
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        console.error(err);
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load admin dashboard"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <PageSpinner message="Loading admin dashboard..." />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-5xl mx-auto py-12">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />

            <div>
              <h2 className="font-bold text-red-800">
                Unable to load dashboard
              </h2>

              <p className="mt-1 text-sm text-red-700">
                {error || "Something went wrong."}
              </p>

              <button
                onClick={() => {
                  setLoading(true);
                  setError("");
                  loadDashboard();
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1500px] space-y-8 text-slate-900">

      {/* Header */}
      <header className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <span className="inline-flex items-center rounded-full border border-red-100 bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-red-600">
            Admin workspace
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Association overview
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500 sm:text-base">
            Track members, review requests and manage boxing operations from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            loadDashboard();
          }}
          className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:self-center"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh data
        </button>
      </header>

      {/* Association snapshot */}
      <section aria-labelledby="admin-snapshot-title" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="admin-snapshot-title" className="text-lg font-bold text-slate-950">
              Association snapshot
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a metric to open its records.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.key}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 sm:h-11 sm:w-11">
                  <Icon className="h-5 w-5" />
                </div>

                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-red-600" />
              </div>

              <p className="mt-4 text-xs font-semibold text-slate-500 sm:text-sm">
                {item.title}
              </p>

              <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {data.stats[item.key]}
              </p>
            </Link>
          );
        })}
        </div>
      </section>

      {/* Membership + Payments */}
      <section aria-labelledby="admin-finance-title" className="space-y-4">
        <div>
          <h2 id="admin-finance-title" className="text-lg font-bold text-slate-950">
            Membership & finance
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review boxer membership status and association payment activity.
          </p>
        </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

        {/* Membership */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              Boxer Membership Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Boxer membership status. Select a count to view matching boxers.
            </p>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
            <Link href="/dashboard/admin/boxers?membership=active" className="group p-4 transition hover:bg-emerald-50/50 sm:p-6">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Active
                </span>
              </div>

              <p className="mt-3 text-3xl font-extrabold text-slate-900 group-hover:text-emerald-700">
                {data.memberships.active}
              </p>
            </Link>

            <Link href="/dashboard/admin/boxers?membership=expired" className="group p-4 transition hover:bg-red-50/50 sm:p-6">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Expired
                </span>
              </div>

              <p className="mt-3 text-3xl font-extrabold text-slate-900 group-hover:text-red-700">
                {data.memberships.expired}
              </p>
            </Link>

            <Link href="/dashboard/admin/boxers?membership=pending" className="group p-4 transition hover:bg-amber-50/50 sm:p-6">
              <div className="flex items-center gap-2 text-amber-600">
                <Clock3 className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Payment pending
                </span>
              </div>

              <p className="mt-3 text-3xl font-extrabold text-slate-900 group-hover:text-amber-700">
                {data.memberships.paymentPending}
              </p>
            </Link>
          </div>
        </div>

        {/* Payments */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              Payment Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Payment activity across the association
            </p>
          </div>

          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
                <IndianRupee className="w-5 h-5 text-emerald-600" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Total Revenue
                </p>

                <p className="text-2xl font-extrabold text-slate-900">
                  {formatCurrency(data.payments.revenue)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 sm:p-4">
                <p className="text-xs text-emerald-700 font-semibold">
                  Paid
                </p>

                <p className="mt-1 text-xl font-bold text-emerald-800">
                  {data.payments.paid}
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 sm:p-4">
                <p className="text-xs text-amber-700 font-semibold">
                  Pending
                </p>

                <p className="mt-1 text-xl font-bold text-amber-800">
                  {data.payments.pending}
                </p>
              </div>

              <div className="rounded-xl bg-red-50 p-3 sm:p-4">
                <p className="text-xs text-red-700 font-semibold">
                  Failed
                </p>

                <p className="mt-1 text-xl font-bold text-red-800">
                  {data.payments.failed}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      </section>

      {/* Review queue */}
      <section aria-labelledby="admin-actions-title" className="space-y-4">
        <div>
          <h2 id="admin-actions-title" className="text-lg font-bold text-slate-950">
            Review queue
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Jump straight to records that may need attention.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardActionCard
            href="/dashboard/admin/boxers?membership=pending"
            icon={Clock3}
            label="Awaiting boxer payment"
            description="Review boxer registrations awaiting payment."
            count={data.memberships.paymentPending}
            countLabel="boxers"
          />
          <DashboardActionCard
            href="/dashboard/admin/profile-changes"
            icon={ClipboardPenLine}
            label="Profile approvals"
            description="Review requested member profile updates."
            count={data.stats.pendingProfileChanges}
            countLabel="requests"
          />
          <DashboardActionCard
            href="/dashboard/documents"
            icon={FileText}
            label="Document review"
            description="Open documents waiting for admin review."
            count={data.pendingDocuments}
            countLabel="documents"
          />
          <DashboardActionCard
            href="#offline-payments"
            icon={IndianRupee}
            label="Offline cash requests"
            description="Confirm or reject cash payment requests."
            countLabel="jump to approvals"
          />
        </div>
      </section>

      <div id="offline-payments" className="scroll-mt-6">
        <PendingCashPayments compact />
      </div>

      {/* Recent Registrations */}
      <section aria-labelledby="recent-registrations-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h2 id="recent-registrations-title" className="text-lg font-bold text-slate-900">
              Recent Registrations
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Latest member accounts across the association
            </p>
          </div>
          <Link
            href="/dashboard/admin/registrations"
            className="inline-flex items-center gap-1 self-start text-sm font-semibold text-red-600 transition hover:text-red-700 sm:self-auto"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-6 py-4 font-semibold text-slate-500">
                  Account
                </th>

                <th className="text-left px-6 py-4 font-semibold text-slate-500">
                  Role
                </th>

                <th className="text-left px-6 py-4 font-semibold text-slate-500">
                  Status
                </th>

                <th className="text-left px-6 py-4 font-semibold text-slate-500">
                  Membership
                </th>

                <th className="text-left px-6 py-4 font-semibold text-slate-500">
                  Registered
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {data.recentUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">
                      {user.email}
                    </p>

                    <p className="text-xs text-slate-400 mt-0.5">
                      User #{user.id}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <span className="font-medium text-slate-700">
                      {roleLabel(user.role)}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses(
                        user.registrationStatus
                      )}`}
                    >
                      {user.registrationStatus.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <p className="font-medium text-slate-700">
                      {user.membershipId || "—"}
                    </p>

                    {user.membershipExpiry && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        Exp: {formatDate(user.membershipExpiry)}
                      </p>
                    )}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {formatDate(user.createdAt)}
                  </td>
                </tr>
              ))}

              {data.recentUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-10 text-center text-slate-400"
                  >
                    No registrations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Schedule and activity */}
      <section aria-labelledby="admin-activity-title" className="space-y-4">
        <div>
          <h2 id="admin-activity-title" className="text-lg font-bold text-slate-950">
            Schedule & activity
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Keep up with upcoming tournaments and the latest payments.
          </p>
        </div>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">

        {/* Tournaments */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upcoming Tournaments
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Next scheduled boxing events
              </p>
            </div>

            <Link
              href="/dashboard/admin/tournaments"
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data.upcomingTournaments.slice(0, 4).map((tournament) => (
              <Link
                key={tournament.id}
                href={`/dashboard/admin/tournaments/${encodeURIComponent(tournamentSlug(tournament.name))}`}
                className="block p-5 hover:bg-slate-50 transition"
              >
                <div className="flex items-start justify-between gap-4">

                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">
                      {tournament.name}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {formatDate(tournament.startDate)}
                      </span>

                      {tournament.location && (
                        <span>{tournament.location}</span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses(
                      tournament.status
                    )}`}
                  >
                    {tournament.status}
                  </span>
                </div>
              </Link>
            ))}

            {data.upcomingTournaments.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-400">
                No upcoming tournaments.
              </div>
            )}
          </div>
        </div>

        {/* Payments */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Payments
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Latest payment activity
              </p>
            </div>
            <Link
              href="/dashboard/payment"
              className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-red-600 transition hover:text-red-700"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data.recentPayments.slice(0, 4).map((payment) => {

              const person =
                payment.boxer?.name ||
                payment.coach?.name ||
                payment.academy?.name ||
                "Unknown member";

              return (
                <div
                  key={payment.id}
                  className="p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {person}
                    </p>

                    <p className="text-xs text-slate-400 mt-1">
                      {payment.type} •{" "}
                      {payment.invoiceNumber || "No invoice"}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-bold text-slate-900">
                      {formatCurrency(payment.amount)}
                    </p>

                    <span
                      className={`inline-flex mt-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusClasses(
                        payment.status
                      )}`}
                    >
                      {payment.status}
                    </span>
                  </div>
                </div>
              );
            })}

            {data.recentPayments.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-400">
                No payments found.
              </div>
            )}
          </div>
        </div>
      </div>
      </section>

    </div>
  );
}

function DashboardActionCard({
  href,
  icon: Icon,
  label,
  description,
  count,
  countLabel,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  description: string;
  count?: number;
  countLabel: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-slate-900">{label}</span>
          {count !== undefined && (
            <span className="text-lg font-extrabold text-slate-950">{count}</span>
          )}
        </span>
        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {description}
        </span>
        <span className="mt-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-400">{countLabel}</span>
          <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-red-600" />
        </span>
      </span>
    </Link>
  );
}

export default function AdminDashboard() {
  const role = useRole();

  return (
    <DashboardLayout role={role || undefined}>
      <AdminDashboardContent />
    </DashboardLayout>
  );
}