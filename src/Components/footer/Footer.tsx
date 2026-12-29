import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";

const footerLinks = [
  {
    heading: "Association",
    links: [
      { label: "About us", href: "/about" },
      { label: "Governance & committees", href: "/governance" },
      { label: "Tournaments", href: "/events" },
      { label: "Previous events", href: "/previous-events" },
      { label: "News", href: "/news" },
      { label: "Grievance cell", href: "/grievance" },
    ],
  },
  {
    heading: "Member services",
    links: [
      { label: "Boxer registration", href: "/register" },
      { label: "Coach registration", href: "/register" },
      { label: "Academy affiliation", href: "/register" },
      { label: "Membership benefits", href: "/register" },
      { label: "Rules & regulations", href: "/about" },
      { label: "Downloads", href: "/login" },
    ],
  },
  {
    heading: "Online services",
    links: [
      { label: "Rankings", href: "/rankings" },
      { label: "Certificates", href: "/login" },
      { label: "Payments", href: "/login" },
      { label: "FAQs", href: "/contact" },
      { label: "Sitemap", href: "/sitemap" },
    ],
  },
];

export default function Footer() {
  return (
    <footer id="contact" className="w-full bg-[#0b1320] text-slate-200">
      <div className="mx-auto max-w-[1920px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-4 border-b border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">
              North Bombay District Amateur Boxing Association
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Registered under The Bombay Public Trusts Act, 1950 · Reg. No.
              F-45151 (MUM)
            </p>
          </div>
          <Link
            href="/register"
            className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 sm:self-auto"
          >
            Membership & registration
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.15fr_1fr] lg:gap-8 lg:py-12">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="relative h-12 w-12 shrink-0">
                <Image
                  src="/logo/download.webp"
                  alt="NBDABA emblem"
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </span>
              <span>
                <span className="block text-lg font-bold tracking-wide text-white">
                  NBDABA
                </span>
                <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                  North Bombay District
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
              Supporting local boxers, coaches and affiliated academies through
              amateur boxing and community events across Mumbai.
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <a
                href="mailto:info@mumbaiboxing.org"
                className="flex items-center gap-2.5 text-slate-300 transition hover:text-white"
              >
                <Mail size={16} className="shrink-0 text-slate-400" />
                info@mumbaiboxing.org
              </a>
              <a
                href="tel:+912212345678"
                className="flex items-center gap-2.5 text-slate-300 transition hover:text-white"
              >
                <Phone size={16} className="shrink-0 text-slate-400" />
                +91 22 1234 5678
              </a>
              <p className="flex items-center gap-2.5 text-slate-300">
                <MapPin size={16} className="shrink-0 text-slate-400" />
                Mumbai, Maharashtra
              </p>
            </div>
          </div>

          {footerLinks.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-sm font-semibold text-white">
                {column.heading}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-slate-400 transition hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} NBDABA. All rights reserved.
          </p>
          <nav aria-label="Legal links" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="transition hover:text-white">
              Privacy policy
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              Terms of use
            </Link>
            <Link href="/sitemap" className="transition hover:text-white">
              Sitemap
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
