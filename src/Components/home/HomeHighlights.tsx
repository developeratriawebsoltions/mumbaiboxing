"use client";

import Link from "next/link";
import { tournamentUrl } from "@/lib/tournament-url";
import TournamentShareButton from "@/Components/events/TournamentShareButton";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Users,
} from "lucide-react";

type Tournament = {
  id: number;
  name: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  weightClass: string | null;
  status: string;
  isFeatured: boolean;
  imageUrl?: string | null;
};

function isTournament(value: unknown): value is Tournament {
  if (typeof value !== "object" || value === null) return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "number" &&
    typeof item.name === "string" &&
    typeof item.status === "string" &&
    typeof item.isFeatured === "boolean" &&
    (typeof item.imageUrl === "string" ||
      item.imageUrl === null ||
      item.imageUrl === undefined) &&
    (typeof item.location === "string" || item.location === null) &&
    (typeof item.startDate === "string" || item.startDate === null) &&
    (typeof item.endDate === "string" || item.endDate === null) &&
    (typeof item.weightClass === "string" || item.weightClass === null)
  );
}

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date to be announced";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateRange(event: Tournament) {
  const start = formatDate(event.startDate);
  if (!event.endDate || start === "Date to be announced") return start;

  const end = formatDate(event.endDate);
  return end === start ? start : `${start} – ${end}`;
}

function eventLabel(event: Tournament) {
  if (event.isFeatured) return "Featured Tournament";
  if (event.status === "ongoing") return "Current Event";
  if (event.status === "open") return "Registration Open";
  return "Upcoming Event";
}

export default function HomeHighlights() {
  const [events, setEvents] = useState<Tournament[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadEvents() {
      setEventsLoading(true);
      setEventsError(false);
      try {
        const response = await fetch("/api/tournaments", {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("Tournament listings are unavailable.");
        }

        const data: unknown = await response.json();
        if (!Array.isArray(data)) {
          throw new Error("Tournament listings returned an invalid response.");
        }

        const activeEvents = data
          .filter(isTournament)
          .filter(
            (event) =>
              !["completed", "cancelled"].includes(event.status)
          )
          .sort((first, second) => {
            if (first.isFeatured !== second.isFeatured) {
              return first.isFeatured ? -1 : 1;
            }

            const firstDate = first.startDate
              ? new Date(first.startDate).getTime()
              : Number.POSITIVE_INFINITY;
            const secondDate = second.startDate
              ? new Date(second.startDate).getTime()
              : Number.POSITIVE_INFINITY;
            return (
              (Number.isFinite(firstDate)
                ? firstDate
                : Number.POSITIVE_INFINITY) -
              (Number.isFinite(secondDate)
                ? secondDate
                : Number.POSITIVE_INFINITY)
            );
          })
          .slice(0, 2);

        if (!cancelled) {
          setEvents(activeEvents);
        }
      } catch {
        if (!cancelled) {
          setEventsError(true);
        }
      } finally {
        if (!cancelled) {
          setEventsLoading(false);
        }
      }
    }

    loadEvents();
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  return (
    <section
      aria-labelledby="home-upcoming-tournaments"
      className="bg-[#f7f8fa] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-12">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-red-700">
              North Bombay District Amateur Boxing Association (NBDABA)
            </p>
            <h2
              id="home-upcoming-tournaments"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
            >
              Upcoming tournaments
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50"
          >
            All tournaments
            <ArrowRight size={16} />
          </Link>
        </div>

        {eventsLoading ? (
          <div
            role="status"
            aria-label="Loading featured tournaments"
            className="grid grid-cols-1 gap-5 lg:grid-cols-2"
          >
            {[0, 1].map((item) => (
              <div
                key={item}
                className="min-h-[280px] animate-pulse rounded-xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : eventsError ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center sm:py-12"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              Unable to load tournaments
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Tournament information is temporarily unavailable.
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="mt-5 min-h-10 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800"
            >
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div
            role="status"
            className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center sm:py-12"
          >
            <h3 className="text-lg font-semibold text-slate-900">
              No tournaments announced
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Featured and upcoming events will appear here when available.
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              All tournaments
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {events.map((event, index) => (
              <article
                key={event.id}
                className="grid min-h-[280px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md md:grid-cols-[minmax(210px,0.85fr)_minmax(0,1.15fr)]"
              >
                <div
                  aria-hidden="true"
                  className="min-h-[200px] border-b border-slate-200 bg-cover md:min-h-full md:border-b-0 md:border-r"
                  style={{
                    backgroundImage: `url('${
                      event.imageUrl ||
                      (index === 0
                        ? "/home/hero-bg-desktop.png"
                        : "/hero.png")
                    }')`,
                    backgroundPosition:
                      index === 0 ? "76% center" : "70% center",
                    backgroundColor: "#e9edf2",
                  }}
                />
                <div className="flex min-w-0 flex-col p-5 sm:p-6">
                  <div className="mb-3 inline-flex w-fit items-center rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold text-red-700">
                    {eventLabel(event)}
                  </div>

                  <h3 className="text-lg font-semibold leading-6 text-slate-950 sm:text-xl">
                    {event.name}
                  </h3>

                  <div className="mt-4 space-y-3 text-sm text-slate-600">
                    <p className="flex items-start gap-2.5">
                      <CalendarDays
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-500"
                      />
                      <span>{formatDateRange(event)}</span>
                    </p>
                    {event.location && (
                      <p className="flex items-start gap-2.5">
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-slate-500"
                        />
                        <span>{event.location}</span>
                      </p>
                    )}
                    {event.weightClass && (
                      <p className="flex items-start gap-2.5">
                        <Users size={16} className="mt-0.5 shrink-0 text-slate-500" />
                        <span>{event.weightClass}</span>
                      </p>
                    )}
                  </div>

                  <div className="-mx-5 -mb-5 mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6">
                    <Link
                      href={tournamentUrl(event)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-md bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800"
                    >
                      View details
                      <ArrowRight size={15} />
                    </Link>
                    <TournamentShareButton tournament={event} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
