"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ChevronDown,
  Medal,
  Search,
  ShieldCheck,
  Target,
  Trophy,
  Users,
} from "lucide-react";

type Ranking = {
  rank: number;
  boxerId: number;
  name: string;
  membershipId: string | null;
  gender: string | null;
  category: string | null;
  weight: string | null;
  weightCategory: string | null;
  ageGroup: string | null;
  academy: {
    id: number;
    name: string;
  } | null;
  points: number;
  tournaments: number;
  provisionalPoints?: number;
  pendingTournaments?: number;
  medals: {
    gold: number;
    silver: number;
    bronze: number;
  };
  latestTournamentDate: string | null;
};

type RankingsResponse = {
  success: boolean;
  season: number | null;
  rankingType: string;
  count: number;
  rankings: Ranking[];
  error?: string;
};

const tabs = [
  {
    label: "ALL",
    displayName: "All",
    value: "all",
  },
  {
    label: "SENIOR",
    displayName: "Senior",
    value: "Senior",
  },
  {
    label: "YOUTH",
    displayName: "Youth",
    value: "Youth",
  },
  {
    label: "WOMEN",
    displayName: "Women",
    value: "Women",
  },
] as const;

const pointsTable = [
  {
    type: "District",
    gold: 20,
    silver: 12,
    bronze: 8,
    participation: 2,
  },
  {
    type: "State",
    gold: 40,
    silver: 25,
    bronze: 15,
    participation: 5,
  },
  {
    type: "National",
    gold: 70,
    silver: 45,
    bronze: 30,
    participation: 10,
  },
  {
    type: "International",
    gold: 100,
    silver: 70,
    bronze: 50,
    participation: 15,
  },
];

export default function RankingsPage() {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [season, setSeason] = useState<number | null>(null);

  const [tab, setTab] = useState<
    "ALL" | "SENIOR" | "YOUTH" | "WOMEN"
  >("ALL");

  const [seasonFilter, setSeasonFilter] = useState("current");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
  |--------------------------------------------------------------------------
  | LOAD LIVE RANKINGS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    async function loadRankings() {
      try {
        setLoading(true);
        setError("");

        const url =
          seasonFilter === "all"
            ? "/api/rankings?season=all&includePending=true"
            : "/api/rankings?includePending=true";

        const response = await fetch(url, {
          cache: "no-store",
        });

        const data: RankingsResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data?.error || "Failed to load rankings."
          );
        }

        setRankings(
          Array.isArray(data.rankings)
            ? data.rankings
            : []
        );

        setSeason(data.season ?? null);
      } catch (err) {
        console.error("Rankings page error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load rankings."
        );
      } finally {
        setLoading(false);
      }
    }

    loadRankings();
  }, [seasonFilter]);

  /*
  |--------------------------------------------------------------------------
  | FILTER
  |--------------------------------------------------------------------------
  */

  const filteredRankings = useMemo(() => {
    const selectedCategory =
      tabs.find((item) => item.label === tab)?.value;

    const normalizedSearch = search.trim().toLowerCase();

    return rankings.filter((ranking) => {
      /*
       * Category filter
       */

      if (
        selectedCategory &&
        selectedCategory !== "all"
      ) {
        const category =
          ranking.category?.trim().toLowerCase();

        const ageGroup =
          ranking.ageGroup?.trim().toLowerCase();

        const selected =
          selectedCategory.toLowerCase();

        const matchesCategory =
          category === selected ||
          ageGroup === selected;

        if (!matchesCategory) {
          return false;
        }
      }

      /*
       * Search
       */

      if (normalizedSearch) {
        const name =
          ranking.name?.toLowerCase() || "";

        const academy =
          ranking.academy?.name?.toLowerCase() || "";

        const membership =
          ranking.membershipId?.toLowerCase() || "";

        if (
          !name.includes(normalizedSearch) &&
          !academy.includes(normalizedSearch) &&
          !membership.includes(normalizedSearch)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [rankings, tab, search]);

  /*
  |--------------------------------------------------------------------------
  | TOP THREE
  |--------------------------------------------------------------------------
  */

  const topThree = useMemo(() => {
    return [...filteredRankings]
      .sort((a, b) => {
        if (a.rank !== b.rank) {
          return a.rank - b.rank;
        }

        return b.points - a.points;
      })
      .slice(0, 3);
  }, [filteredRankings]);

  /*
  |--------------------------------------------------------------------------
  | STATS
  |--------------------------------------------------------------------------
  */

  const totalPoints = useMemo(() => {
    return filteredRankings.reduce(
      (sum, ranking) => sum + ranking.points,
      0
    );
  }, [filteredRankings]);

  const totalTournaments = useMemo(() => {
    return filteredRankings.reduce(
      (sum, ranking) => sum + ranking.tournaments,
      0
    );
  }, [filteredRankings]);

  const totalGold = useMemo(() => {
    return filteredRankings.reduce(
      (sum, ranking) => sum + ranking.medals.gold,
      0
    );
  }, [filteredRankings]);

  const totalSilver = useMemo(() => {
    return filteredRankings.reduce(
      (sum, ranking) => sum + ranking.medals.silver,
      0
    );
  }, [filteredRankings]);

  const totalBronze = useMemo(() => {
    return filteredRankings.reduce(
      (sum, ranking) => sum + ranking.medals.bronze,
      0
    );
  }, [filteredRankings]);

  return (
    <div className="home-rankings min-h-screen bg-[#f7f8fa] text-[#081019]">
     
      {/* =========================================================
          STATS
      ========================================================= */}

      <section
        aria-label="Ranking statistics"
        className="home-rankings-stats border-y border-slate-200 bg-[#f7f9fc]"
      >
        <div className="mx-auto max-w-[1920px] px-5 py-5 sm:px-8 sm:py-6 lg:px-12">
          <dl className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-4 md:divide-y-0">
            <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 p-4 sm:p-5 lg:gap-x-4 lg:p-6">
              <dt className="col-span-2 row-start-1 grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 text-xs font-medium text-slate-600">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700">
                  <Users size={19} />
                </span>
                Ranked athletes
              </dt>
              <dd className="col-start-2 row-start-2 mt-1 text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : filteredRankings.length}
              </dd>
            </div>
            <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 p-4 sm:p-5 lg:gap-x-4 lg:p-6">
              <dt className="col-span-2 row-start-1 grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 text-xs font-medium text-slate-600">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700">
                  <Trophy size={19} />
                </span>
                Tournament entries
              </dt>
              <dd className="col-start-2 row-start-2 mt-1 text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalTournaments}
              </dd>
            </div>
            <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 p-4 sm:p-5 lg:gap-x-4 lg:p-6">
              <dt className="col-span-2 row-start-1 grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 text-xs font-medium text-slate-600">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700">
                  <Target size={19} />
                </span>
                Total points
              </dt>
              <dd className="col-start-2 row-start-2 mt-1 text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalPoints}
              </dd>
            </div>
            <div className="grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 p-4 sm:p-5 lg:gap-x-4 lg:p-6">
              <dt className="col-span-2 row-start-1 grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 text-xs font-medium text-slate-600">
                <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-700">
                  <Medal size={19} />
                </span>
                Gold medals
              </dt>
              <dd className="col-start-2 row-start-2 mt-1 text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalGold}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* =========================================================
          MAIN RANKINGS
      ========================================================= */}

      <section className="home-rankings-board relative overflow-hidden bg-[#05070a]">

        <div className="relative mx-auto max-w-[1920px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">

          {/* Section Header */}

          <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">

            <div>

              <div className="mb-2 flex items-center gap-2">

                <span className="h-2 w-2 rounded-full bg-red-600" />

                <p className="text-xs font-bold uppercase tracking-[0.14em] text-red-700">
                  Official Leaderboard
                </p>

              </div>

              <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Ranked athletes
              </h2>

              <p className="mt-2 text-sm text-slate-600">
                Browse published standings by division, academy, medals, and points.
              </p>

            </div>

            {/* Season selector */}

            <div className="flex flex-col gap-1.5">

              <label
                htmlFor="ranking-season"
                className="text-xs font-semibold text-slate-600"
              >
                Season
              </label>

              <div className="relative">

              <select
                id="ranking-season"
                value={seasonFilter}
                onChange={(e) =>
                  setSeasonFilter(e.target.value)
                }
                className="appearance-none rounded-lg border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm font-medium text-slate-800 outline-none transition-colors focus:border-red-600"
              >
                <option value="current">
                  Current Season
                </option>

                <option value="all">
                  All Time
                </option>
              </select>

              <ChevronDown
                size={15}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              </div>

            </div>

          </div>

          {/* =====================================================
              CONTROLS
          ===================================================== */}

          <div className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">

            {/* Tabs */}

            <div
              role="group"
              aria-label="Filter rankings by category"
              className="flex gap-2 overflow-x-auto"
            >

              {tabs.map((item) => {

                const active = tab === item.label;

                return (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setTab(item.label)
                    }
                    className={`shrink-0 rounded-lg px-4 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
                      active
                        ? "bg-red-600 text-white"
                        : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {item.displayName}
                  </button>
                );
              })}

            </div>

            {/* Search */}

            <div className="relative w-full sm:max-w-[340px] lg:w-[340px]">

              <label htmlFor="ranking-search" className="sr-only">
                Search athletes, academies, or membership IDs
              </label>

              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="ranking-search"
                type="search"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Name, academy, or member ID"
                className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-red-600"
              />

            </div>

          </div>

          {/* =====================================================
              TOP THREE
          ===================================================== */}

          {!loading &&
            !error &&
            topThree.length > 0 && (

              <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">

                {topThree.map((ranking) => {

                  const isFirst =
                    ranking.rank === 1;

                  const isSecond =
                    ranking.rank === 2;

                  return (
                    <article
                      key={ranking.boxerId}
                      className={`relative overflow-hidden rounded-[24px] border p-6 ${
                        isFirst
                          ? "border-amber-500/20 bg-amber-500/[0.035]"
                          : isSecond
                            ? "border-slate-400/15 bg-slate-400/[0.025]"
                            : "border-orange-500/15 bg-orange-500/[0.025]"
                      }`}
                    >

                      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/[0.025] blur-2xl" />

                      <div className="relative">

                        <div className="flex items-start justify-between">

                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-sm font-black ${
                              isFirst
                                ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                                : isSecond
                                  ? "border-slate-400/20 bg-slate-400/10 text-slate-300"
                                  : "border-orange-500/20 bg-orange-500/10 text-orange-400"
                            }`}
                          >
                            #{ranking.rank}
                          </div>

                          <Trophy
                            size={19}
                            className={
                              isFirst
                                ? "text-amber-400"
                                : isSecond
                                  ? "text-slate-400"
                                  : "text-orange-400"
                            }
                          />

                        </div>

                        <div className="mt-7 flex items-center gap-3">

                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-sm font-black text-red-500">
                            {ranking.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">

                            <h3 className="truncate text-base font-bold text-white">
                              {ranking.name}
                            </h3>

                            <p className="mt-1 truncate text-[10px] text-slate-600">
                              {ranking.academy?.name ||
                                "North Bombay District Amateur Boxing Association (NBDABA)"}
                            </p>
                            {ranking.pendingTournaments ? (
                              <p className="mt-1 text-[9px] font-bold text-amber-400">
                                Provisional · awaiting association approval
                              </p>
                            ) : null}

                          </div>

                        </div>

                        <div className="mt-6 flex items-end justify-between">

                          <div>

                            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-600">
                              Points
                            </p>

                            <p className="mt-1 text-3xl font-black text-white">
                              {ranking.points}
                            </p>
                            {ranking.provisionalPoints ? (
                              <p className="mt-1 text-[9px] font-semibold text-amber-400">
                                {ranking.provisionalPoints} provisional
                              </p>
                            ) : null}

                          </div>

                          <div className="text-right">

                            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-600">
                              Medals
                            </p>

                            <p className="mt-1 text-xs font-bold text-slate-400">
                              {ranking.medals.gold}G{" "}
                              {ranking.medals.silver}S{" "}
                              {ranking.medals.bronze}B
                            </p>

                          </div>

                        </div>

                      </div>

                    </article>
                  );
                })}

              </div>
            )}

          {/* =====================================================
              TABLE
          ===================================================== */}

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="h-1 bg-red-700" />

            {/* Table Header */}

            <div className="home-rankings-table-header hidden grid-cols-[70px_minmax(260px,1.5fr)_1fr_120px_150px_130px] gap-4 border-b border-white/[0.07] px-6 py-4 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600 lg:grid">

              <span>
                Rank
              </span>

              <span>
                Boxer
              </span>

              <span>
                Category
              </span>

              <span>
                Academy
              </span>

              <span>
                Medals
              </span>

              <span className="text-right">
                Points
              </span>

            </div>

            {/* Loading */}

            {loading ? (

              <div className="space-y-1 p-3">

                {[1, 2, 3, 4, 5, 6].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex animate-pulse items-center gap-4 rounded-xl p-4"
                    >

                      <div className="h-9 w-9 rounded-full bg-white/[0.05]" />

                      <div className="h-10 w-10 rounded-full bg-white/[0.05]" />

                      <div className="flex-1">

                        <div className="h-3 w-40 rounded bg-white/[0.05]" />

                        <div className="mt-2 h-2 w-24 rounded bg-white/[0.03]" />

                      </div>

                      <div className="hidden h-3 w-16 rounded bg-white/[0.04] sm:block" />

                    </div>
                  )
                )}

              </div>

            ) : error ? (

              <div className="px-5 py-16 text-center">

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10">
                  <ShieldCheck
                    size={20}
                    className="text-red-500"
                  />
                </div>

                <p className="mt-4 text-sm font-semibold text-red-400">
                  Unable to load rankings.
                </p>

                <p className="mt-2 text-xs text-slate-600">
                  Please try again later.
                </p>

              </div>

            ) : filteredRankings.length === 0 ? (

              <div
                className="home-rankings-empty px-5 text-center"
                role="status"
                aria-live="polite"
              >
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
                  <Trophy size={21} />
                </div>
                <p className="home-rankings-empty-title mt-3 text-base font-semibold text-slate-900">
                  {rankings.length === 0
                    ? "Rankings are not published yet"
                    : "No athletes match these filters"}
                </p>
                <p className="home-rankings-empty-description mt-1 text-sm text-slate-600">
                  {rankings.length === 0
                    ? "Approved tournament results will appear here once they are available."
                    : "Try another category or search term, or clear your filters."}
                </p>
                {rankings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab("ALL");
                      setSearch("");
                      setSeasonFilter("current");
                    }}
                    className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Clear filters
                  </button>
                )}

              </div>

            ) : (

              <div className="divide-y divide-white/[0.05]">

                {filteredRankings.map(
                  (ranking) => (

                    <div
                      key={ranking.boxerId}
                      className="group px-4 py-4 transition-colors hover:bg-white/[0.02] sm:px-6"
                    >

                      {/* Desktop */}

                      <div className="home-rankings-row hidden grid-cols-[70px_minmax(260px,1.5fr)_1fr_120px_150px_130px] items-center gap-4 lg:grid">

                        {/* Rank */}

                        <div>

                          <div
                            className={`flex h-9 w-9 items-center justify-center rounded-full border text-[10px] font-black ${
                              ranking.rank === 1
                                ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                                : ranking.rank === 2
                                  ? "border-slate-400/20 bg-slate-400/10 text-slate-300"
                                  : ranking.rank === 3
                                    ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                                    : "border-white/[0.06] bg-white/[0.025] text-slate-600"
                            }`}
                          >
                            {String(
                              ranking.rank
                            ).padStart(2, "0")}
                          </div>

                        </div>

                        {/* Boxer */}

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-500/15 bg-red-500/[0.07] text-xs font-black text-red-500">
                            {ranking.name
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div className="min-w-0">

                            <p className="truncate text-sm font-bold text-slate-200">
                              {ranking.name}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-600">
                              {ranking.membershipId ||
                                "Membership ID unavailable"}
                            </p>
                            {ranking.pendingTournaments ? (
                              <p className="mt-1 text-[9px] font-bold text-amber-400">
                                Provisional · awaiting association approval
                              </p>
                            ) : null}

                          </div>

                        </div>

                        {/* Category */}

                        <div>

                          <p className="text-xs font-semibold text-slate-400">
                            {ranking.category ||
                              ranking.ageGroup ||
                              "—"}
                          </p>

                          <p className="mt-1 text-[9px] text-slate-600">
                            {ranking.weightCategory ||
                              ranking.weight ||
                              "—"}
                          </p>

                        </div>

                        {/* Academy */}

                        <p className="truncate text-xs text-slate-500">
                          {ranking.academy?.name ||
                            "North Bombay District Amateur Boxing Association (NBDABA)"}
                        </p>

                        {/* Medals */}

                        <div className="flex items-center gap-3 text-[10px] font-bold">

                          <span className="text-amber-400">
                            {ranking.medals.gold}G
                          </span>

                          <span className="text-slate-400">
                            {ranking.medals.silver}S
                          </span>

                          <span className="text-orange-400">
                            {ranking.medals.bronze}B
                          </span>

                        </div>

                        {/* Points */}

                        <div className="text-right">

                          <p className="text-base font-black text-red-500">
                            {ranking.points}
                          </p>
                          {ranking.provisionalPoints ? (
                            <p className="mt-1 text-[9px] font-semibold text-amber-400">
                              {ranking.provisionalPoints} provisional
                            </p>
                          ) : null}

                          <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-700">
                            points
                          </p>

                        </div>

                      </div>

                      {/* Mobile */}

                      <div className="home-rankings-mobile-row lg:hidden">

                        <div className="flex items-start gap-3">

                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-[10px] font-black ${
                              ranking.rank === 1
                                ? "border-amber-500/20 bg-amber-500/10 text-amber-400"
                                : ranking.rank === 2
                                  ? "border-slate-400/20 bg-slate-400/10 text-slate-300"
                                  : ranking.rank === 3
                                    ? "border-orange-500/20 bg-orange-500/10 text-orange-400"
                                    : "border-white/[0.06] bg-white/[0.025] text-slate-600"
                            }`}
                          >
                            {ranking.rank}
                          </div>

                          <div className="flex min-w-0 flex-1 items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-red-500/15 bg-red-500/[0.07] text-xs font-black text-red-500">
                              {ranking.name
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div className="min-w-0">

                              <p className="truncate text-sm font-bold text-white">
                                {ranking.name}
                              </p>

                              <p className="mt-1 truncate text-[10px] text-slate-600">
                                {ranking.academy?.name ||
                                  "North Bombay District Amateur Boxing Association (NBDABA)"}
                              </p>
                              {ranking.pendingTournaments ? (
                                <p className="mt-1 text-[9px] font-bold text-amber-400">
                                  Provisional · awaiting association approval
                                </p>
                              ) : null}

                            </div>

                          </div>

                          <div className="text-right">

                            <p className="text-base font-black text-red-500">
                              {ranking.points}
                            </p>
                            {ranking.provisionalPoints ? (
                              <p className="mt-1 text-[9px] font-semibold text-amber-400">
                                {ranking.provisionalPoints} provisional
                              </p>
                            ) : null}

                            <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-slate-700">
                              pts
                            </p>

                          </div>

                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/[0.05] pt-3">

                          <div>

                            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-700">
                              Category
                            </p>

                            <p className="mt-1 text-[10px] font-semibold text-slate-400">
                              {ranking.category ||
                                ranking.ageGroup ||
                                "—"}
                            </p>

                          </div>

                          <div>

                            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-700">
                              Weight
                            </p>

                            <p className="mt-1 text-[10px] font-semibold text-slate-400">
                              {ranking.weightCategory ||
                                ranking.weight ||
                                "—"}
                            </p>

                          </div>

                          <div>

                            <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-slate-700">
                              Medals
                            </p>

                            <p className="mt-1 text-[10px] font-semibold text-slate-400">
                              {ranking.medals.gold}G{" "}
                              {ranking.medals.silver}S{" "}
                              {ranking.medals.bronze}B
                            </p>

                          </div>

                        </div>

                      </div>

                    </div>
                  )
                )}

              </div>
            )}

            {/* Footer */}

            {!loading &&
              !error &&
              filteredRankings.length > 0 && (

                <div className="border-t border-white/[0.06] bg-white/[0.015] px-5 py-4 sm:px-6">

                  <div className="flex flex-col gap-2 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-600 sm:flex-row sm:items-center sm:justify-between">

                    <span>
                      {season
                        ? `Season ${season}`
                        : "All Time Rankings"}
                    </span>

                    <span>
                      {filteredRankings.length} Ranked Athletes
                    </span>

                  </div>

                </div>
              )}

          </div>

        </div>
      </section>

      <section
        aria-labelledby="ranking-medals-title"
        className="border-y border-slate-200 bg-white"
      >
        <div className="mx-auto grid max-w-[1920px] gap-7 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-12 lg:px-12">
          <div>
            <p className="text-sm font-semibold text-red-700">
              Rankings overview
            </p>
            <h2
              id="ranking-medals-title"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
            >
              Medal summary
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Medal totals for athletes in the current ranking view.
            </p>
          </div>

          <dl className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <dt className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Medal size={19} />
                </span>
                Gold
              </dt>
              <dd className="text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalGold}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <dt className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Medal size={19} />
                </span>
                Silver
              </dt>
              <dd className="text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalSilver}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <dt className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-700">
                  <Medal size={19} />
                </span>
                Bronze
              </dt>
              <dd className="text-2xl font-bold tabular-nums text-slate-950">
                {loading ? "—" : totalBronze}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        aria-labelledby="ranking-points-title"
        className="home-rankings-points-guide bg-[#f7f8fa]"
      >
        <div className="mx-auto max-w-[1920px] px-5 py-12 sm:px-8 sm:py-14 lg:px-12">
          <div className="mb-7 flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-red-700">
                <span className="h-2 w-2 rounded-full bg-red-700" />
                Ranking method
              </p>
              <h2
                id="ranking-points-title"
                className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
              >
                Points by tournament level
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
                Verified results earn points based on tournament level and
                finishing position.
              </p>
            </div>
            <p className="inline-flex self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 sm:self-auto">
              {pointsTable.length} tournament levels
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-t-2 border-slate-200 border-t-red-700 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-[36%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th
                      scope="col"
                      rowSpan={2}
                      className="px-5 py-4 align-middle text-xs font-semibold uppercase tracking-wide text-slate-600"
                    >
                      Tournament level
                    </th>
                    <th
                      scope="colgroup"
                      colSpan={4}
                      className="px-5 py-3 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500"
                    >
                      Points awarded
                    </th>
                  </tr>
                  <tr className="border-b border-slate-200 bg-white">
                    <th scope="col" className="px-4 py-3 text-center text-xs font-semibold text-amber-800">
                      Gold
                    </th>
                    <th scope="col" className="px-4 py-3 text-center text-xs font-semibold text-slate-600">
                      Silver
                    </th>
                    <th scope="col" className="px-4 py-3 text-center text-xs font-semibold text-orange-800">
                      Bronze
                    </th>
                    <th scope="col" className="px-4 py-3 text-center text-xs font-semibold text-slate-600">
                      Participation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pointsTable.map((item, index) => (
                    <tr
                      key={item.type}
                      className="transition-colors hover:bg-slate-50"
                    >
                      <th
                        scope="row"
                        className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900"
                      >
                        <span className="mr-3 font-mono text-xs font-medium text-slate-400">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.type}
                      </th>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 justify-center rounded-md bg-amber-50 px-3 py-1.5 font-bold tabular-nums text-amber-800">
                          {item.gold}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 justify-center rounded-md bg-slate-100 px-3 py-1.5 font-bold tabular-nums text-slate-700">
                          {item.silver}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 justify-center rounded-md bg-orange-50 px-3 py-1.5 font-bold tabular-nums text-orange-800">
                          {item.bronze}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex min-w-12 justify-center rounded-md bg-slate-50 px-3 py-1.5 font-semibold tabular-nums text-slate-700">
                          {item.participation}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}