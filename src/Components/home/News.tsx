"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  ExternalLink,
  Newspaper,
  X,
} from "lucide-react";
import { news, type NewsItem } from "@/data/news";

export default function News() {
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const latestNews = [...news]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    .slice(0, 3);

  useEffect(() => {
    if (!selectedNews) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedNews(null);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selectedNews]);

  return (
    <>
      <section id="news" className="border-t border-slate-200 bg-[#f7f8fa]">
        <div className="mx-auto max-w-[1920px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-red-600">
              From the association
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              News & announcements
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Updates on local boxing, events and association activities.
            </p>
          </div>

          <Link
            href="/news"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-slate-800 transition hover:text-red-600 sm:self-auto"
          >
            All news
            <ArrowRight size={16} />
          </Link>
        </div>

        {latestNews.length > 0 ? (
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((item) => {
              const articleHref = item.externalUrl || "/news";
              const articleLinkProps = item.externalUrl
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {};
              const readLabel = item.externalUrl
                ? "Read source"
                : "Read article";

              return (
                <article
                  key={item.id}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  {item.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => setSelectedNews(item)}
                      aria-label={`View full newspaper clipping: ${item.title}`}
                      aria-haspopup="dialog"
                      className="group/image relative block h-[300px] w-full overflow-hidden bg-white text-left sm:h-[340px] lg:h-[380px]"
                    >
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain object-center p-3"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent px-4 pb-3 pt-8 text-left text-xs font-semibold text-white opacity-0 transition-opacity group-hover/image:opacity-100 group-focus-visible/image:opacity-100">
                        View full clipping
                      </span>
                    </button>
                  ) : (
                    <div className="flex aspect-[16/9] items-center justify-center gap-3 bg-slate-100 text-slate-400">
                      <Newspaper size={23} strokeWidth={1.6} />
                      <span className="text-sm font-medium">
                        Association update
                      </span>
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-red-700">
                        {item.category}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        <time dateTime={item.date}>{formatDate(item.date)}</time>
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-6 text-slate-900">
                      <a
                        href={articleHref}
                        {...articleLinkProps}
                        className="transition-colors hover:text-red-700"
                      >
                        {item.title}
                      </a>
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                      {item.summary}
                    </p>

                    <a
                      href={articleHref}
                      {...articleLinkProps}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-800 transition-colors hover:text-red-600"
                    >
                      {readLabel}
                      <ArrowRight size={15} />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-7 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <Newspaper size={28} className="mx-auto text-slate-400" />
            <h3 className="mt-3 font-semibold text-slate-900">
              No news available
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Association updates will appear here.
            </p>
          </div>
        )}
        </div>
      </section>

      {selectedNews?.imageUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedNews(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-clipping-title"
            className="flex max-h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-red-700">
                  {selectedNews.category} · {formatDate(selectedNews.date)}
                </p>
                <h2
                  id="news-clipping-title"
                  className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 sm:text-base"
                >
                  {selectedNews.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Close newspaper clipping"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative min-h-[50vh] flex-1 bg-slate-950 sm:min-h-[65vh]">
              <Image
                src={selectedNews.imageUrl}
                alt={selectedNews.title}
                fill
                sizes="100vw"
                className="object-contain p-2 sm:p-4"
              />
            </div>

            {selectedNews.externalUrl && (
              <div className="flex justify-end border-t border-slate-200 px-4 py-3 sm:px-5">
                <a
                  href={selectedNews.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-red-600"
                >
                  Open original source
                  <ExternalLink size={15} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function formatDate(date: string) {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
}
