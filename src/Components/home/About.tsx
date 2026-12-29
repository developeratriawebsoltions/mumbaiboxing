
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  ShieldCheck,
  Users,
} from "lucide-react";

const committeeMembers = [
  {
    number: "01",
    role: "President",
    name: "Mr. Subhash Mahadeo Kolge",
    image: "/committee/subhash-kolge.jpeg",
  },
    {
    number: "02",
    role: "Vice President",
    name: "Mr. Rajendra Sakharam Jathar",
    image: "/committee/Mr. Rajendra Sakharam Jathar.jpeg",
  }
,
  {
    number: "03",
    role: "Secretary",
    name: "Mr. Subodh Pandharinath Raorane",
    image: "/committee/subodh-raorane.jpeg",
  },
  {
    number: "04",
    role: "Joint Secretary",
    name: "Mr. Shailesh Chandrabhan Tripathi",
    image: "/committee/shailesh-tripathi.jpeg",
  },

    {
    number: "05",
    role: "Treasurer",
    name: "Vivek Shrikant Rane",
    image: "/committee/Vivek Shrikant Rane.jpeg",
  },
  {
    number: "06",
    role: "Executive Committee Members",
    name: "Mr. Dipak Manohar Kurulkar",
    image: "/committee/dipak-kurulkar.png",
  },
  {
    number: "07",
    role: "Executive Committee Members",
    name: "Mr. Nitin Thakoor",
    image: "/committee/nitin-thakur.jpeg",
  },
];

const highlights = [
  {
    title: "Athlete Development",
    description:
      "Creating pathways from grassroots boxing to higher levels of competition.",
    icon: Users,
  },
  {
    title: "Transparent Governance",
    description:
      "Promoting fairness, accountability, and professional sporting administration.",
    icon: ShieldCheck,
  },
  {
    title: "Sporting Excellence",
    description:
      "Supporting athletes, coaches, officials, and boxing communities.",
    icon: Award,
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-white text-[#081019]"
    >
      <div className="mx-auto grid w-full max-w-[1920px] grid-cols-1 items-start gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-12 lg:py-20">
        <div className="max-w-[760px]">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-red-700">
            About NBDABA
          </p>
          <h2 className="mt-3 text-[clamp(34px,4vw,56px)] font-semibold leading-[1.08] tracking-tight text-slate-950">
            Supporting boxing
            <span className="text-red-700"> across Mumbai</span>
          </h2>
          <p className="mt-6 text-base leading-7 text-slate-700">
            North Bombay District Amateur Boxing Association (NBDABA) supports
            grassroots boxing, develops athletes, and works with coaches and
            academies to create opportunities to compete at every level.
          </p>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            The Association also works on athlete welfare, transparent
            governance, and technical development across Mumbai&apos;s boxing
            community.
          </p>
          <Link
            href="/about"
            className="mt-7 inline-flex min-h-11 items-center gap-3 rounded-md bg-red-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            Explore about the association
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="w-full rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-7">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-slate-500">
                Association priorities
              </p>
              <h3 className="mt-1 text-lg font-semibold text-slate-950">
                How we support the sport
              </h3>
            </div>
            <p className="text-sm font-medium text-slate-600">
              Established 1985
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {highlights.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 py-5 first:pt-4 last:pb-0"
                >
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white text-red-700">
                    <Icon size={19} />
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION DIVIDER */}
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-12">
        <div className="h-px w-full bg-[#e6e9ee]" />
      </div>

      {/* MANAGING COMMITTEE */}
      <section
        aria-labelledby="about-committee-title"
        className="mx-auto w-full max-w-[1920px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
      >
        <div className="mb-7 flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-red-700">
              Association governance
            </p>
            <h2
              id="about-committee-title"
              className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
            >
              Managing committee
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Office bearers and executive committee members.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-md bg-slate-100 px-3 py-2 font-semibold text-slate-700">
              Term: 2025 – 2030
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-600">
              {committeeMembers.length} members
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {committeeMembers.map((member) => (
            <article
              key={member.number}
              className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]"
            >
              <div className="relative aspect-square overflow-hidden bg-slate-100">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="min-h-[128px] p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-red-700">
                  {member.role}
                </p>
                <h3 className="mt-2 text-base font-semibold leading-6 text-slate-950">
                  {member.name}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
