"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Search, Users } from "lucide-react";
import DashboardLayout from "@/Components/layout/DashboardLayout";
import { useRole } from "@/hooks/useRole";

type Registration = {
  id: number;
  email: string;
  role: string;
  registrationStatus: string;
  membershipId: string | null;
  membershipExpiry: string | null;
  createdAt: string;
};

const roles = ["All roles", "boxer", "coach", "academy", "referee_judge"];

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function roleLabel(role: string) {
  switch (role) {
    case "boxer":
      return "Boxer";
    case "coach":
      return "Coach";
    case "academy":
      return "Academy";
    case "referee_judge":
      return "Referee / Judge";
    default:
      return role;
  }
}

function statusClass(status: string) {
  if (status === "ACTIVE") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "PAYMENT_PENDING") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-slate-200 bg-slate-50 text-slate-600";
}

async function fetchRegistrations(): Promise<Registration[]> {
  const response = await fetch("/api/admin/registrations", {
    cache: "no-store",
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result?.error || "Unable to load registrations.");
  }
  if (!Array.isArray(result)) {
    throw new Error("Invalid registrations response.");
  }

  return result;
}

export default function AdminRegistrationsPage() {
  const role = useRole();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All roles");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchRegistrations()
      .then((result) => {
        if (active) setRegistrations(result);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load registrations."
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

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return registrations.filter((registration) => {
      const matchesRole =
        roleFilter === "All roles" || registration.role === roleFilter;
      const matchesSearch =
        !query ||
        [
          registration.email,
          registration.membershipId,
          String(registration.id),
        ].some((value) => value?.toLowerCase().includes(query));

      return matchesRole && matchesSearch;
    });
  }, [registrations, roleFilter, search]);

  const refresh = async () => {
    setRefreshing(true);
    setError("");
    try {
      setRegistrations(await fetchRegistrations());
    } catch (refreshError) {
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to load registrations."
      );
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <DashboardLayout role={role || undefined}>
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1500px] space-y-5">
          <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <Link
                href="/dashboard/admin"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-red-600"
              >
                <ArrowLeft size={14} />
                Admin dashboard
              </Link>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                All registrations
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Boxer, coach, academy, and referee/judge accounts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading || refreshing}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
            >
              <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
              Refresh
            </button>
          </header>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Registration directory
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {loading
                    ? "Loading accounts..."
                    : `${filtered.length} of ${registrations.length} accounts`}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-[minmax(240px,1fr)_190px]">
                <label className="relative block">
                  <span className="sr-only">Search registrations</span>
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search email, membership ID, or account ID"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-red-400"
                  />
                </label>
                <label>
                  <span className="sr-only">Filter by role</span>
                  <select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-red-400"
                  >
                    {roles.map((item) => (
                      <option key={item} value={item}>
                        {item === "All roles" ? item : roleLabel(item)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {error && (
              <p role="alert" className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="h-12 animate-pulse rounded bg-slate-100" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-4 py-16 text-center">
                <Users size={28} className="mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-800">No registrations found</p>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search or role.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50">
                    <tr>
                      {["Account", "Role", "Registration status", "Membership", "Registered"].map((heading) => (
                        <th key={heading} className="whitespace-nowrap px-5 py-3 text-xs font-semibold text-slate-500">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((registration) => (
                      <tr key={registration.id} className="transition hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{registration.email}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Account #{registration.id}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-slate-700">
                          {roleLabel(registration.role)}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass(registration.registrationStatus)}`}>
                            {registration.registrationStatus.replaceAll("_", " ")}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-700">
                            {registration.membershipId || "—"}
                          </p>
                          {registration.membershipExpiry && (
                            <p className="mt-0.5 text-xs text-slate-400">
                              Exp: {formatDate(registration.membershipExpiry)}
                            </p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(registration.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </DashboardLayout>
  );
}
