
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import DashboardLayout from "@/Components/layout/DashboardLayout";
import { useRole } from "@/hooks/useRole";
import {
  Search,
  RefreshCw,
  FileText,
  X,
  ArrowLeft,
  ExternalLink,
  AlertCircle,
  Users,
  CheckCircle2,
  ShieldAlert,
  FileWarning,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type Doc = {
  id: number;
  label: string;
  filePath: string;
  fileType: string;
};

type MembershipFilter = "All" | "Active" | "Expired" | "Pending";

type Boxer = {
  id: number;
  name: string;
  dob: string | null;
  weight: string | null;
  ageGroup: string | null;
  rank: number | null;
  createdAt: string;
  user: {
    email: string;
    createdAt: string;
    registrationStatus: string;
    membershipExpiry: string | null;
    documents: Doc[];
  };
  academy: { name: string } | null;
  medical: {
    fitnessStatus: string;
    expiryDate: string | null;
    eligible: boolean;
  } | null;
};

type MedicalFilter =
  | "All"
  | "Valid"
  | "Expired"
  | "Expiring Soon"
  | "No Record";

const filters: MedicalFilter[] = [
  "All",
  "Valid",
  "Expired",
  "Expiring Soon",
  "No Record",
];

const membershipFilters: MembershipFilter[] = [
  "All",
  "Active",
  "Expired",
  "Pending",
];

const PAGE_SIZE = 10;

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

function boxerId(boxer: Boxer) {
  const year = new Date(boxer.user.createdAt).getFullYear();

  return `MBA-BXR-${year}-${String(boxer.id).padStart(4, "0")}`;
}

function MedicalBadge({ status }: { status?: string }) {
  const colors: Record<string, string> = {
    Valid: "bg-green-50 text-green-700 border-green-200",
    Expired: "bg-red-50 text-red-700 border-red-200",
    "Expiring Soon": "bg-amber-50 text-amber-700 border-amber-200",
  };

  const label = status || "No Record";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium ${
        colors[label] ||
        "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      {label}
    </span>
  );
}

function EligibilityBadge({
  eligible,
}: {
  eligible: boolean | null;
}) {
  if (eligible === null) {
    return <span className="text-gray-400">—</span>;
  }

  return (
    <span
      className={`text-xs font-medium ${
        eligible ? "text-green-700" : "text-red-600"
      }`}
    >
      {eligible ? "Yes" : "No"}
    </span>
  );
}

function isImage(doc: Doc) {
  return (
    doc.fileType?.toLowerCase().startsWith("image") ||
    /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(doc.filePath)
  );
}

function getMedicalStatus(boxer: Boxer) {
  if (!boxer.medical) return "No Record";

  if (boxer.medical.expiryDate) {
    const expiry = new Date(boxer.medical.expiryDate);
    if (!Number.isNaN(expiry.getTime())) {
      const remaining = expiry.getTime() - Date.now();
      if (remaining <= 0) return "Expired";
      if (remaining <= 30 * 24 * 60 * 60 * 1000) return "Expiring Soon";
      return "Valid";
    }
  }

  return boxer.medical.fitnessStatus || "Valid";
}

export default function AdminBoxersPage() {
  const role = useRole();
  const searchParams = useSearchParams();

  const [boxers, setBoxers] = useState<Boxer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filterMedical, setFilterMedical] = useState<MedicalFilter>("All");
  const [filterMembership, setFilterMembership] = useState<MembershipFilter>("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [docsModal, setDocsModal] = useState<{
    name: string;
    docs: Doc[];
  } | null>(null);

  const [preview, setPreview] = useState<Doc | null>(null);

  const loadBoxers = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const response = await fetch("/api/admin/boxers", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || data?.error) {
        throw new Error(data?.error || "Failed to load boxers.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid response from server.");
      }

      setBoxers(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load boxers."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadBoxers();
  }, [loadBoxers]);

  useEffect(() => {
    const param = searchParams.get("membership");
    if (param === "active") setFilterMembership("Active");
    else if (param === "expired") setFilterMembership("Expired");
    else if (param === "pending") setFilterMembership("Pending");
  }, [searchParams]);

  useEffect(() => {
    if (!docsModal) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (preview) {
          setPreview(null);
        } else {
          setDocsModal(null);
        }
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [docsModal, preview]);

  const stats = useMemo(
    () => ({
      total: boxers.length,
      valid: boxers.filter(
        (b) => getMedicalStatus(b) === "Valid"
      ).length,
      expired: boxers.filter(
        (b) => getMedicalStatus(b) === "Expired"
      ).length,
      noRecord: boxers.filter((b) => !b.medical).length,
    }),
    [boxers]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const now = new Date();

    return boxers.filter((boxer) => {
      const matchesSearch =
        !query ||
        [
          boxer.name,
          boxer.user.email,
          boxer.academy?.name,
          boxerId(boxer),
        ].some((value) => value?.toLowerCase().includes(query));

      const matchesMedical =
        filterMedical === "All" ||
        getMedicalStatus(boxer) === filterMedical;

      let matchesMembership = true;
      if (filterMembership === "Active") {
        matchesMembership =
          boxer.user.registrationStatus === "ACTIVE" &&
          !!boxer.user.membershipExpiry &&
          new Date(boxer.user.membershipExpiry) > now;
      } else if (filterMembership === "Expired") {
        matchesMembership =
          !!boxer.user.membershipExpiry &&
          new Date(boxer.user.membershipExpiry) <= now;
      } else if (filterMembership === "Pending") {
        matchesMembership = boxer.user.registrationStatus === "PAYMENT_PENDING";
      }

      return matchesSearch && matchesMedical && matchesMembership;
    });
  }, [boxers, search, filterMedical, filterMembership]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visiblePage = Math.min(currentPage, totalPages);
  const firstResult = filtered.length === 0 ? 0 : (visiblePage - 1) * PAGE_SIZE + 1;
  const lastResult = Math.min(visiblePage * PAGE_SIZE, filtered.length);
  const paginatedBoxers = filtered.slice(
    (visiblePage - 1) * PAGE_SIZE,
    visiblePage * PAGE_SIZE
  );

  const activeFilterCount =
    Number(Boolean(search.trim())) +
    Number(filterMedical !== "All") +
    Number(filterMembership !== "All");

  const clearFilters = () => {
    setSearch("");
    setFilterMedical("All");
    setFilterMembership("All");
    setCurrentPage(1);
  };

  const openDocuments = (boxer: Boxer) => {
    setPreview(null);
    setDocsModal({
      name: boxer.name,
      docs: boxer.user.documents ?? [],
    });
  };

  const closeDocuments = () => {
    setDocsModal(null);
    setPreview(null);
  };

  return (
    <DashboardLayout role={role || undefined}>
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1600px] space-y-6">

          {/* PAGE HEADER */}
          <div className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-600">
                Admin / Athlete management
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Boxer directory
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Review boxer profiles, medical clearance and membership status.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadBoxers(true)}
              disabled={loading || refreshing}
              className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={() => void loadBoxers(true)}
                className="font-medium underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* SUMMARY */}
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-sm font-bold text-slate-900">Roster overview</h2>
            <p className="text-xs text-slate-500">
              Counts cover all boxers; filters below only change the directory results.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              {
                label: "Total Boxers",
                value: stats.total,
                color: "text-slate-950",
                icon: Users,
                iconColor: "bg-slate-100 text-slate-600",
              },
              {
                label: "Medical Valid",
                value: stats.valid,
                color: "text-emerald-700",
                icon: CheckCircle2,
                iconColor: "bg-emerald-50 text-emerald-600",
              },
              {
                label: "Medical Expired",
                value: stats.expired,
                color: "text-red-600",
                icon: ShieldAlert,
                iconColor: "bg-red-50 text-red-600",
              },
              {
                label: "No Medical Record",
                value: stats.noRecord,
                color: "text-amber-700",
                icon: FileWarning,
                iconColor: "bg-amber-50 text-amber-600",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 sm:text-sm">
                      {item.label}
                    </p>
                    <p className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${item.color}`}>
                      {loading ? "—" : item.value}
                    </p>
                  </div>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconColor}`}>
                    <item.icon size={19} />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* FILTERS */}
          <section
            aria-labelledby="boxer-filters-title"
            className="admin-boxer-filters rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <SlidersHorizontal size={17} />
                </span>
                <div>
                  <h2 id="boxer-filters-title" className="text-sm font-bold text-slate-900">
                    Filter boxer records
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Each filter applies to the boxer directory below
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">
                  {activeFilterCount === 0
                    ? "No filters applied"
                    : `${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} applied`}
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-red-600 transition hover:text-red-700 hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 pt-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <label htmlFor="boxer-search" className="mb-2 block text-xs font-semibold text-slate-600">
                  Search boxer
                </label>
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="boxer-search"
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Name, email, boxer ID or academy"
                    aria-label="Search boxers"
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:bg-white focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="membership-filter" className="mb-2 block text-xs font-semibold text-slate-600">
                  Membership status
                </label>
                <select
                  id="membership-filter"
                  value={filterMembership}
                  onChange={(event) => {
                    const selected = membershipFilters.find(
                      (filter) => filter === event.currentTarget.value
                    );
                    if (selected) {
                      setFilterMembership(selected);
                      setCurrentPage(1);
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-4 focus:ring-red-50"
                >
                  <option value="All">All membership statuses</option>
                  <option value="Active">Active membership</option>
                  <option value="Expired">Expired membership</option>
                  <option value="Pending">Awaiting payment</option>
                </select>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Based on the boxer&apos;s registration and membership expiry.
                </p>
              </div>

              <div>
                <label htmlFor="medical-filter" className="mb-2 block text-xs font-semibold text-slate-600">
                  Medical clearance
                </label>
                <select
                  id="medical-filter"
                  value={filterMedical}
                  onChange={(event) => {
                    const selected = filters.find(
                      (filter) => filter === event.currentTarget.value
                    );
                    if (selected) {
                      setFilterMedical(selected);
                      setCurrentPage(1);
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-red-400 focus:ring-4 focus:ring-red-50"
                >
                  {filters.map((filter) => (
                    <option key={filter} value={filter}>
                      {filter === "All" ? "All medical statuses" : filter}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Expiring soon means the medical expiry date is within 30 days.
                </p>
              </div>
            </div>
          </section>

          {/* MAIN TABLE SECTION */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            {/* TABLE HEADER */}
            <div className="border-b border-slate-200 p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Registered boxers
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {loading
                      ? "Loading records..."
                      : `Showing ${firstResult}–${lastResult} of ${filtered.length} matching profiles`}
                  </p>
                </div>
              </div>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded bg-gray-100"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-4 py-16 text-center">
                <Users
                  size={30}
                  className="mx-auto mb-3 text-gray-300"
                />
                <p className="font-medium text-gray-800">
                  No boxers found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try another search or medical status.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-3 text-sm font-medium text-red-600 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {/* DESKTOP TABLE */}
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1150px] text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr className="border-b border-gray-200">
                        {[
                          "Boxer",
                          "DOB",
                          "Weight",
                          "Age Group",
                          "Rank",
                          "Academy",
                          "Medical",
                          "Eligible",
                          "Documents",
                          "Registered",
                        ].map((heading) => (
                          <th
                            key={heading}
                            className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-600"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {paginatedBoxers.map((boxer) => (
                        <tr
                          key={boxer.id}
                          className="hover:bg-gray-50"
                        >
                          <td className="px-4 py-3">
                            <div className="min-w-[175px]">
                              <p className="font-semibold text-gray-900">
                                {boxer.name}
                              </p>
                              <p className="mt-0.5 text-xs text-gray-500">
                                {boxerId(boxer)}
                              </p>
                              <p className="mt-0.5 break-all text-xs text-gray-400">
                                {boxer.user.email}
                              </p>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                            {formatDate(boxer.dob)}
                          </td>

                          <td className="px-4 py-3 text-gray-600">
                            {boxer.weight ?? "—"}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                            {boxer.ageGroup ?? "—"}
                          </td>

                          <td className="px-4 py-3 font-semibold text-gray-800">
                            {boxer.rank != null
                              ? `#${boxer.rank}`
                              : "—"}
                          </td>

                          <td className="px-4 py-3 text-gray-600">
                            <span className="block min-w-[100px]">
                              {boxer.academy?.name ?? "—"}
                            </span>
                          </td>

                          <td className="px-4 py-3">
                            <div className="space-y-1">
                              <MedicalBadge
                                status={getMedicalStatus(boxer)}
                              />
                              {boxer.medical?.expiryDate && (
                                <p className="whitespace-nowrap text-[11px] text-gray-400">
                                  Exp: {formatDate(boxer.medical.expiryDate)}
                                </p>
                              )}
                            </div>
                          </td>

                          <td className="px-4 py-3">
                            <EligibilityBadge
                              eligible={
                                boxer.medical
                                  ? boxer.medical.eligible
                                  : null
                              }
                            />
                          </td>

                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => openDocuments(boxer)}
                              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                            >
                              <FileText size={14} />
                              {boxer.user.documents?.length ?? 0} Docs
                            </button>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                            {formatDate(boxer.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* MOBILE AND TABLET LIST */}
                <div className="divide-y divide-gray-100 lg:hidden">
                  {paginatedBoxers.map((boxer) => (
                    <div key={boxer.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900">
                            {boxer.name}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500">
                            {boxerId(boxer)}
                          </p>
                          <p className="mt-1 break-all text-xs text-gray-400">
                            {boxer.user.email}
                          </p>
                        </div>

                        <MedicalBadge
                          status={getMedicalStatus(boxer)}
                        />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                        {[
                          ["DOB", formatDate(boxer.dob)],
                          ["Weight", boxer.weight ?? "—"],
                          ["Age Group", boxer.ageGroup ?? "—"],
                          [
                            "Rank",
                            boxer.rank != null
                              ? `#${boxer.rank}`
                              : "—",
                          ],
                          [
                            "Academy",
                            boxer.academy?.name ?? "—",
                          ],
                          [
                            "Eligible",
                            boxer.medical
                              ? boxer.medical.eligible
                                ? "Yes"
                                : "No"
                              : "—",
                          ],
                          [
                            "Medical Expiry",
                            formatDate(
                              boxer.medical?.expiryDate ?? null
                            ),
                          ],
                          [
                            "Registered",
                            formatDate(boxer.createdAt),
                          ],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p className="text-xs text-gray-400">
                              {label}
                            </p>
                            <p className="mt-0.5 break-words font-medium text-gray-700">
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => openDocuments(boxer)}
                        className="mt-4 inline-flex h-9 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <FileText size={15} />
                        View Documents (
                        {boxer.user.documents?.length ?? 0})
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {!loading && filtered.length > 0 && (
              <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Showing {firstResult}–{lastResult} of {filtered.length} matching boxers
                  <span className="text-slate-400"> ({boxers.length} total)</span>
                </p>
                <nav
                  aria-label="Boxer directory pagination"
                  className="flex items-center justify-between gap-3 sm:justify-end"
                >
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.max(1, visiblePage - 1))}
                    disabled={visiblePage === 1}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                    Previous
                  </button>
                  <span aria-live="polite" className="min-w-[5rem] text-center text-xs font-medium text-slate-600">
                    Page {visiblePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.min(totalPages, visiblePage + 1))}
                    disabled={visiblePage === totalPages}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={15} />
                  </button>
                </nav>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* DOCUMENTS MODAL */}
      {docsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              closeDocuments();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="docs-title"
            className="flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl"
          >
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-4 py-4 sm:px-5">
              <div>
                <h2
                  id="docs-title"
                  className="text-lg font-semibold text-gray-900"
                >
                  {docsModal.name}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {docsModal.docs.length} uploaded documents
                </p>
              </div>

              <button
                type="button"
                onClick={closeDocuments}
                aria-label="Close documents"
                className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
              {docsModal.docs.length === 0 ? (
                <div className="py-12 text-center">
                  <FileText
                    size={30}
                    className="mx-auto mb-3 text-gray-300"
                  />
                  <p className="text-sm text-gray-500">
                    No documents uploaded.
                  </p>
                </div>
              ) : preview ? (
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setPreview(null)}
                      className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-red-600"
                    >
                      <ArrowLeft size={16} />
                      Back to documents
                    </button>

                    <a
                      href={preview.filePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:underline"
                    >
                      Open in new tab
                      <ExternalLink size={14} />
                    </a>
                  </div>

                  <p className="mb-3 text-sm font-semibold capitalize text-gray-900">
                    {preview.label.replace(/-/g, " ")}
                  </p>

                  {isImage(preview) ? (
                    <div className="rounded-lg border border-gray-200 bg-gray-50 p-2">
                      <img
                        src={preview.filePath}
                        alt={preview.label}
                        className="mx-auto max-h-[55vh] w-full object-contain"
                      />
                    </div>
                  ) : (
                    <iframe
                      src={preview.filePath}
                      title={preview.label}
                      className="h-[55vh] min-h-[300px] w-full rounded-lg border border-gray-200"
                    />
                  )}
                </div>
              ) : (
                <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                  {docsModal.docs.map((doc) => (
                    <button
                      type="button"
                      key={doc.id}
                      onClick={() => setPreview(doc)}
                      className="flex w-full items-center gap-3 p-3 text-left hover:bg-gray-50"
                    >
                      {isImage(doc) ? (
                        <img
                          src={doc.filePath}
                          alt={doc.label}
                          className="h-12 w-12 shrink-0 rounded-md border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-500">
                          <FileText size={21} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-medium capitalize text-gray-800">
                          {doc.label.replace(/-/g, " ")}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {isImage(doc) ? "Image" : "Document"}
                        </p>
                      </div>

                      <span className="text-xs font-medium text-red-600">
                        View
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
