import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Medal, Trophy, Users } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Previous Events",
  description:
    "View NBDABA's participation and medal-winning results from the 1st Maharashtra State Boxing Championship 2026 in Sangli.",
  path: "/previous-events",
});

const menMedals = [
  ["Neeraj Rajbhar", "Silver", "🥈"],
  ["Vinay Vishwakarma", "Silver", "🥈"],
  ["Ashish Mahadik", "Silver", "🥈"],
  ["Hrithik Gupta", "Bronze", "🥉"],
  ["Waliullah Khan", "Bronze", "🥉"],
] as const;

const womenMedals = [
  ["Janhavi Churi", "Gold", "🥇"],
  ["Ayushi Yadav", "Gold", "🥇"],
  ["Tejaswini Mardhekar", "Silver", "🥈"],
  ["Priyanka Prajapati", "Silver", "🥈"],
  ["Pooja Varma", "Bronze", "🥉"],
] as const;

const gallery = [
  { src: "/perviousevent/image1.jpeg", alt: "NBDABA team and officials at the Maharashtra State Boxing Championship" },
  { src: "/perviousevent/image2.jpeg", alt: "NBDABA boxers celebrating at the championship" },
  { src: "/perviousevent/image3.jpeg", alt: "State championship medal ceremony" },
  { src: "/perviousevent/image4.jpeg", alt: "NBDABA women's team with the runner-up trophy" },
];

function MedalList({
  title,
  category,
  athletes,
}: {
  title: string;
  category: string;
  athletes: readonly (readonly [string, string, string])[];
}) {
  return (
    <article className="overflow-hidden rounded-[24px] border border-[#e3e7ec] bg-white shadow-[0_18px_50px_rgba(17,24,39,0.08)]">
      <header className="border-b border-[#edf0f3] px-6 py-5 sm:px-7">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#f50919]">{category}</p>
        <h2 className="mt-1 text-2xl font-black tracking-[-0.03em] text-[#101b2d]">{title}</h2>
      </header>
      <div className="divide-y divide-[#edf0f3]">
        {athletes.map(([name, medal, emoji]) => (
          <div key={name} className="flex items-center justify-between gap-4 px-6 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <span className="text-xl" aria-hidden="true">{emoji}</span>
              <span className="font-bold text-[#202b3d]">{name}</span>
            </div>
            <span className="rounded-full bg-[#f4f6f8] px-3 py-1 text-xs font-bold text-[#66758a]">{medal}</span>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function PreviousEventsPage() {
  return (
    <main className="min-h-screen bg-[#f5f6f8] text-[#101b2d]">
      <section className="relative isolate overflow-hidden bg-[#070a0f] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(245,9,25,0.20),transparent_28%),linear-gradient(115deg,transparent_65%,rgba(245,9,25,0.12)_65%,rgba(245,9,25,0.12)_72%,transparent_72%)]" />
        <div className="relative mx-auto max-w-[1488px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <nav aria-label="Breadcrumb" className="mb-10 flex items-center gap-3 text-xs font-semibold sm:text-sm">
            <Link href="/" className="text-slate-400 transition hover:text-white">Home</Link>
            <span className="text-slate-600">/</span>
            <Link href="/events" className="text-slate-400 transition hover:text-white">Tournaments</Link>
            <span className="text-slate-600">/</span>
            <span className="text-[#ff3045]">Previous Event</span>
          </nav>

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_420px]">
            <div>
              <p className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#ff3045]">
                <span className="h-[3px] w-8 bg-[#ff3045]" />
                Historic Championship Result
              </p>
              <h1 className="mt-6 max-w-[900px] text-[clamp(42px,6vw,82px)] font-black uppercase leading-[0.94] tracking-[-0.055em]">
                Maharashtra State
                <span className="block text-[#ff3045]">Boxing 2026</span>
              </h1>
              <p className="mt-7 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-300 sm:text-base">
                <CalendarDays size={20} className="text-[#ff3045]" />
                Sangli • 18 November 2026
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                ["2", "Gold"],
                ["5", "Silver"],
                ["3", "Bronze"],
              ].map(([count, label]) => (
                <div key={label} className="rounded-[18px] border border-white/10 bg-white/[0.055] px-3 py-5 text-center backdrop-blur">
                  <strong className="block text-4xl font-black text-white">{count}</strong>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1488px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
          <article className="rounded-[24px] border border-[#e3e7ec] bg-white p-6 shadow-[0_18px_50px_rgba(17,24,39,0.07)] sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f50919]">District Highlights</p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.035em] text-[#101b2d] sm:text-[42px]">A proud moment for North Bombay</h2>
            <p className="mt-5 max-w-[820px] text-base leading-8 text-[#5d6a7d]">
              NBDABA&apos;s athletes delivered an extraordinary performance at the 1st Maharashtra State Boxing Championship 2026 in Sangli,
              returning with 10 state medals and the Women&apos;s Team First Runner-Up Trophy.
            </p>
          </article>

          <aside className="rounded-[24px] bg-[#f50919] p-7 text-white shadow-[0_18px_50px_rgba(245,9,25,0.18)]">
            <Trophy size={34} strokeWidth={2.4} />
            <p className="mt-8 text-xs font-extrabold uppercase tracking-[0.16em] text-red-100">Team Honour</p>
            <h2 className="mt-2 text-3xl font-black leading-tight">Women&apos;s Team<br />First Runner-Up</h2>
            <p className="mt-4 text-sm font-bold text-red-100">10 medals • 2 gold • 5 silver • 3 bronze</p>
          </aside>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <MedalList title="Men’s Category" category="5 Medal Winners" athletes={menMedals} />
          <MedalList title="Women’s Category" category="5 Medal Winners" athletes={womenMedals} />
        </div>

        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between gap-5">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#f50919]">Championship Gallery</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.035em] text-[#101b2d] sm:text-[42px]">Moments from Sangli</h2>
            </div>
            <Medal size={34} className="hidden text-[#f50919] sm:block" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {gallery.map((image, index) => (
              <div
                key={image.src}
                className={`group relative min-h-[260px] overflow-hidden rounded-[22px] bg-slate-200 sm:min-h-[320px] ${index === 0 ? "md:row-span-2 md:min-h-[656px]" : ""}`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.035]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-80" />
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 rounded-[24px] border border-[#e3e7ec] bg-white px-6 py-8 shadow-[0_18px_50px_rgba(17,24,39,0.07)] sm:px-9">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Users size={30} className="text-[#f50919]" />
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#f50919]">Leadership & Support</p>
              <h2 className="mt-2 text-3xl font-black tracking-[-0.035em]">With gratitude</h2>
            </div>
            <div className="grid gap-7 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.08em] text-[#101b2d]">Team Coaching Staff</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-[#5d6a7d]">
                  <li><strong>Head Coach:</strong> Krishna Soni</li>
                  <li><strong>Coach cum Manager:</strong> Shivam Vishwakarma</li>
                  <li><strong>Coach cum Manager:</strong> Prathmesh Khandagle</li>
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-[0.08em] text-[#101b2d]">Association Office Bearers</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-[#5d6a7d]">
                  <li><strong>President:</strong> Subhash Kolge</li>
                  <li><strong>Vice President:</strong> Rajendra Jathar</li>
                  <li><strong>Honorary Secretary:</strong> Subodh Raorane</li>
                  <li><strong>Joint Secretary:</strong> Shailesh Tripathi</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-8 border-t border-[#edf0f3] pt-6">
            <p className="text-sm leading-7 text-[#5d6a7d]">
              With thanks to all parents, partner boxing academies, well-wishers, Pradeep Mahilagir (Coaches Commission Head),
              and Dr. Krishna Kamble (Academy Commission Head).
            </p>
          </div>
        </section>

        <div className="mt-10 flex justify-center">
          <Link href="/events" className="group inline-flex min-h-[52px] items-center gap-3 rounded-full bg-[#101b2d] px-7 text-sm font-extrabold uppercase tracking-[0.08em] text-white transition hover:bg-[#f50919]">
            View All Tournaments
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </main>
  );
}
