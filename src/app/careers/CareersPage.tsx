"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  HeartHandshake,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

type ApplicationType = "Career" | "Internship" | "Volunteer";

const vacancies = [
  { title: "Sports Event Coordinator", department: "Event Management", type: "Full-time", location: "Mumbai", description: "Support the planning and delivery of association sporting events." },
  { title: "Administrative Executive", department: "Administration", type: "Full-time", location: "Mumbai", description: "Assist association operations, records and stakeholder coordination." },
  { title: "Social Media Executive", department: "Marketing & Media", type: "Part-time", location: "Mumbai / Hybrid", description: "Help develop approved digital content for association programmes." },
  { title: "Boxing Coach", department: "Athlete Development", type: "Contract", location: "Mumbai", description: "Support athlete development under approved technical guidance." },
  { title: "Sports Management Intern", department: "Operations", type: "Internship", location: "Mumbai", description: "Gain practical exposure to sports operations and event administration." },
];

const volunteers = [
  { title: "Event support", description: "Venue preparation, scheduling and logistics." },
  { title: "Registration and helpdesk", description: "Participant check-in and general enquiries." },
  { title: "Media and photography", description: "Approved event coverage and digital content." },
  { title: "Community outreach", description: "Promote grassroots boxing initiatives." },
  { title: "Tournament assistance", description: "Non-technical support under authorised officials." },
  { title: "Athlete support", description: "General event information and assistance." },
];

const initialForm = {
  applicationType: "Career" as ApplicationType,
  opportunity: "",
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  city: "",
  availability: "",
  experience: "",
};

export default function CareersPage() {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [selectedVacancy, setSelectedVacancy] = useState<(typeof vacancies)[number] | null>(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const departments = useMemo(() => [...new Set(vacancies.map((role) => role.department))], []);
  const types = useMemo(() => [...new Set(vacancies.map((role) => role.type))], []);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return vacancies.filter((role) => {
      const searchable = `${role.title} ${role.department} ${role.type} ${role.description}`.toLowerCase();
      return (!needle || searchable.includes(needle)) &&
        (!department || role.department === department) &&
        (!employmentType || role.type === employmentType);
    });
  }, [query, department, employmentType]);

  const opportunities = useMemo(() => {
    if (form.applicationType === "Volunteer") return ["General interest", ...volunteers.map((item) => item.title)];
    if (form.applicationType === "Internship") return ["General interest", ...vacancies.filter((role) => role.type === "Internship").map((role) => role.title)];
    return ["General interest", ...vacancies.filter((role) => role.type !== "Internship").map((role) => role.title)];
  }, [form.applicationType]);

  function setApplication(type: ApplicationType, opportunity = "") {
    setForm((current) => ({ ...current, applicationType: type, opportunity }));
    setConfirmed(false);
    document.querySelector("#application")?.scrollIntoView({ behavior: "smooth" });
  }

  function clearFilters() {
    setQuery("");
    setDepartment("");
    setEmploymentType("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.applicationType) nextErrors.applicationType = "Select an application type.";
    if (!form.opportunity) nextErrors.opportunity = "Select an opportunity.";
    if (form.firstName.trim().length < 2) nextErrors.firstName = "Enter your first name.";
    if (form.lastName.trim().length < 2) nextErrors.lastName = "Enter your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = "Enter a valid email address.";
    if (!/^[0-9+\-\s()]{7,}$/.test(form.mobile)) nextErrors.mobile = "Enter a valid mobile number.";
    if (!form.city.trim()) nextErrors.city = "Enter your city.";
    if (!form.availability) nextErrors.availability = "Select availability.";
    if (file && file.size > 5 * 1024 * 1024) nextErrors.file = "File must be 5 MB or smaller.";
    if (file && !/\.(pdf|docx)$/i.test(file.name)) nextErrors.file = "Upload a PDF or DOCX file.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setConfirmed(true);
  }

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  return (
    <main className="overflow-hidden bg-white text-[#071016]">
      <section className="relative min-h-[420px] bg-[#071016] text-white">
        <Image src="/home/hero-bg-desktop.png" alt="" fill priority className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,16,22,.97)_0%,rgba(7,16,22,.78)_55%,rgba(7,16,22,.35)_100%)]" />
        <div className="relative mx-auto flex min-h-[420px] max-w-[1200px] items-center px-5 py-14 sm:px-8 lg:px-12">
          <div className="max-w-[700px]">
            <div className="mb-4 text-sm font-semibold text-[#d9e1ea]">
              NBDABA / Careers & Volunteering
            </div>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Build your future in boxing
            </h1>
            <p className="mt-5 max-w-[650px] text-base leading-7 text-[#d9e1ea]">
              Behind every champion is a dedicated team. Bring your talent, passion and commitment to the people shaping boxing across Mumbai.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#careers" className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#f50919] px-5 text-sm font-semibold text-white hover:bg-[#d80718]">
                Explore vacancies <ArrowRight size={17} />
              </a>
              <a href="#volunteering" className="inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-white/60 px-5 text-sm font-semibold text-white hover:bg-white hover:text-[#071016]">
                Become a volunteer
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f4f6f7] py-12">
        <div className="mx-auto grid max-w-[1200px] gap-5 px-5 sm:px-8 md:grid-cols-2 lg:px-12">
          <Link href="#careers" className="group rounded-sm border border-[#dde2e6] bg-white p-6">
            <BriefcaseBusiness className="text-[#f50919]" size={32} />
            <h2 className="mt-4 text-xl font-bold">Careers & vacancies</h2>
            <p className="mt-2 text-sm leading-6 text-[#58677a]">Explore professional sports opportunities.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#f50919]">View opportunities <ChevronRight size={17} /></span>
          </Link>
          <Link href="#volunteering" className="group rounded-sm border border-[#dde2e6] bg-white p-6">
            <HeartHandshake className="text-[#f50919]" size={32} />
            <h2 className="mt-4 text-xl font-bold">Volunteering</h2>
            <p className="mt-2 text-sm leading-6 text-[#58677a]">Contribute your time and skills to the boxing community.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#f50919]">View volunteer roles <ChevronRight size={17} /></span>
          </Link>
        </div>
      </section>

      <section id="careers" className="scroll-mt-28 py-14">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-[#f50919]">Opportunity directory</p>
              <h2 className="mt-2 text-3xl font-bold">Career opportunities</h2>
            </div>
            <p className="rounded-sm bg-[#fff1f2] px-4 py-2 text-sm font-bold text-[#a10b15]">Demo listings — not active vacancies</p>
          </div>

          <div className="mt-10 grid gap-3 rounded-sm border border-[#dde2e6] bg-[#f4f6f7] p-4 md:grid-cols-[2fr_1fr_1fr_auto]">
            <label className="flex items-center gap-3 rounded-sm bg-white px-4">
              <Search size={19} className="text-[#758397]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search roles, departments or keywords" className="h-12 min-w-0 w-full outline-none" />
            </label>
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className="h-12 rounded-sm bg-white px-3 outline-none" aria-label="Department">
              <option value="">All departments</option>
              {departments.map((item) => <option key={item}>{item}</option>)}
            </select>
            <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} className="h-12 rounded-sm bg-white px-3 outline-none" aria-label="Employment type">
              <option value="">All types</option>
              {types.map((item) => <option key={item}>{item}</option>)}
            </select>
            <button onClick={clearFilters} className="h-12 px-4 text-sm font-bold text-[#f50919]">Clear filters</button>
          </div>
          <p className="mt-5 text-sm font-bold text-[#58677a]">{filtered.length} {filtered.length === 1 ? "match" : "matches"}</p>

          {filtered.length ? (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {filtered.map((role) => (
                <article key={role.title} className="rounded-sm border border-[#dde2e6] bg-white p-6 shadow-[0_8px_28px_rgba(7,16,22,.06)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-[#f50919]">Demo</span>
                      <h3 className="mt-2 text-xl font-bold">{role.title}</h3>
                    </div>
                    <BriefcaseBusiness className="shrink-0 text-[#cbd3dc]" />
                  </div>
                  <p className="mt-4 text-[#58677a]">{role.description}</p>
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-[#344256]">
                    <span>{role.department}</span><span>{role.type}</span><span className="inline-flex items-center gap-1"><MapPin size={15} /> {role.location}</span>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={() => setSelectedVacancy(role)} className="rounded-sm border border-[#071016] px-5 py-3 text-sm font-bold">View details</button>
                    <button onClick={() => setApplication(role.type === "Internship" ? "Internship" : "Career", role.title)} className="rounded-sm bg-[#f50919] px-5 py-3 text-sm font-bold text-white">Apply now</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-sm border border-dashed border-[#bdc6cf] p-10 text-center">
              <h3 className="text-xl font-bold">No opportunities match these filters</h3>
              <p className="mt-2 text-[#58677a]">Clear the filters or try a broader search.</p>
              <button onClick={clearFilters} className="mt-5 font-bold text-[#f50919]">Clear filters</button>
            </div>
          )}
        </div>
      </section>

      <section id="volunteering" className="scroll-mt-28 border-y border-[#dde2e6] bg-[#f4f6f7] py-14">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <p className="text-sm font-semibold text-[#f50919]">Join the team</p>
          <h2 className="mt-2 text-3xl font-bold">Volunteering</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#58677a]">Explore ways to contribute. Volunteer arrangements and eligibility require association approval.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {volunteers.map((role) => (
              <article key={role.title} className="rounded-sm border border-[#dde2e6] bg-white p-5">
                <HeartHandshake className="text-[#f50919]" />
                <h3 className="mt-4 text-lg font-bold">{role.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#58677a]">{role.description}</p>
                <button onClick={() => setApplication("Volunteer", role.title)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#f50919]">Apply to volunteer <ArrowRight size={16} /></button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="text-sm font-semibold text-[#f50919]">Why join</p>
              <h2 className="mt-2 text-3xl font-bold">Make an impact</h2>
              <p className="mt-4 max-w-xl leading-7 text-[#58677a]">Build practical experience, work with committed teams and support grassroots boxing development.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {["Practical experience", "Teamwork", "Community connections", "Grassroots development"].map((item) => (
                <div key={item} className="flex items-center gap-3 border-l-4 border-[#f50919] bg-[#f4f6f7] p-5 font-bold"><Check size={20} className="text-[#f50919]" /> {item}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="application" className="scroll-mt-28 bg-[#f4f6f7] py-14">
        <div className="mx-auto max-w-[960px] px-5 sm:px-8">
          <p className="text-sm font-semibold text-[#f50919]">Demo application</p>
          <h2 className="mt-2 text-3xl font-bold">Apply or express interest</h2>
          <p className="mt-4 text-[#58677a]">This preview validates entries only. It does not upload, store or send your information.</p>
          {confirmed ? (
            <div className="mt-8 rounded-sm border border-green-300 bg-green-50 p-8" role="status">
              <h3 className="text-2xl font-bold text-green-900">Demo validation complete</h3>
              <p className="mt-3 text-green-800">No information was uploaded, stored or sent. This is not an application submission.</p>
              <button onClick={() => setConfirmed(false)} className="mt-5 font-bold text-green-900 underline">Return to form</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-8 grid gap-5 rounded-sm bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-8">
              <label className="grid gap-2 text-sm font-bold">Application type
                <select required value={form.applicationType} onChange={(e) => setForm((c) => ({ ...c, applicationType: e.target.value as ApplicationType, opportunity: "" }))} className="h-12 rounded-sm border border-[#cbd3dc] px-3">
                  <option>Career</option><option>Internship</option><option>Volunteer</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-bold">Preferred opportunity
                <select required value={form.opportunity} onChange={(e) => updateField("opportunity", e.target.value)} className="h-12 rounded-sm border border-[#cbd3dc] px-3">
                  <option value="">Select an opportunity</option>
                  {opportunities.map((item) => <option key={item}>{item}</option>)}
                </select>
                {errors.opportunity && <span className="text-xs text-red-600">{errors.opportunity}</span>}
              </label>
              {[
                ["firstName", "First name"], ["lastName", "Last name"], ["email", "Email"], ["mobile", "Mobile"], ["city", "City"],
              ].map(([field, label]) => (
                <label key={field} className="grid gap-2 text-sm font-bold">{label}
                  <input type={field === "email" ? "email" : "text"} value={form[field as keyof typeof form]} onChange={(e) => updateField(field as keyof typeof form, e.target.value)} className="h-12 rounded-sm border border-[#cbd3dc] px-3" />
                  {errors[field] && <span className="text-xs text-red-600">{errors[field]}</span>}
                </label>
              ))}
              <label className="grid gap-2 text-sm font-bold">Availability
                <select value={form.availability} onChange={(e) => updateField("availability", e.target.value)} className="h-12 rounded-sm border border-[#cbd3dc] px-3">
                  <option value="">Select availability</option>
                  {["Full-time", "Part-time", "Weekends", "Event-based", "Flexible"].map((item) => <option key={item}>{item}</option>)}
                </select>
                {errors.availability && <span className="text-xs text-red-600">{errors.availability}</span>}
              </label>
              <label className="grid gap-2 text-sm font-bold sm:col-span-2">Qualification / experience (optional)
                <textarea value={form.experience} onChange={(e) => updateField("experience", e.target.value)} rows={4} className="rounded-sm border border-[#cbd3dc] p-3" />
              </label>
              <label className="grid gap-2 text-sm font-bold sm:col-span-2">CV / resume (optional)
                <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => { setFile(e.target.files?.[0] || null); setErrors((c) => ({ ...c, file: "" })); }} className="block text-sm" />
                {errors.file && <span className="text-xs text-red-600">{errors.file}</span>}
                <span className="font-normal text-[#58677a]">PDF or DOCX, maximum 5 MB.</span>
              </label>
              <label className="flex items-start gap-3 text-sm sm:col-span-2">
                <input type="checkbox" required className="mt-1" />
                <span>I understand this is a demo and no information will be uploaded, stored or sent.</span>
              </label>
              <button type="submit" className="min-h-[52px] rounded-sm bg-[#f50919] px-6 text-sm font-semibold text-white sm:col-span-2">Validate demo application</button>
            </form>
          )}
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <h2 className="text-3xl font-bold">Frequently asked questions</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              ["Are these active vacancies?", "No. The roles shown are illustrative demo listings and are not approved openings."],
              ["Does this form submit an application?", "No. The preview only demonstrates client-side validation."],
              ["Can I volunteer?", "Volunteer categories are illustrative. Eligibility and arrangements require association approval."],
              ["Where can I find official updates?", "Use the official NBDABA website and contact channels for approved opportunities."],
            ].map(([question, answer]) => (
              <div key={question} className="border border-[#dde2e6] p-6"><h3 className="font-bold">{question}</h3><p className="mt-2 text-sm leading-6 text-[#58677a]">{answer}</p></div>
            ))}
          </div>
        </div>
      </section>

      {selectedVacancy && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-labelledby="role-title">
          <div className="max-h-[90vh] w-full max-w-[650px] overflow-y-auto rounded-sm bg-white p-7">
            <div className="flex justify-between gap-4">
              <div><span className="text-xs font-semibold text-[#f50919]">Demo role details</span><h2 id="role-title" className="mt-2 text-2xl font-bold">{selectedVacancy.title}</h2></div>
              <button onClick={() => setSelectedVacancy(null)} aria-label="Close details" className="h-10 w-10 shrink-0 rounded-full border"><X /></button>
            </div>
            <p className="mt-5 text-[#58677a]">{selectedVacancy.description}</p>
            <div className="mt-5 grid gap-3 rounded-sm bg-[#f4f6f7] p-4 text-sm">
              <p><strong>Department:</strong> {selectedVacancy.department}</p><p><strong>Type:</strong> {selectedVacancy.type}</p><p><strong>Location:</strong> {selectedVacancy.location}</p>
            </div>
            <p className="mt-5 text-sm text-[#58677a]">Actual requirements, workplace arrangements and selection criteria require association approval.</p>
            <button onClick={() => { const role = selectedVacancy; setSelectedVacancy(null); setApplication(role.type === "Internship" ? "Internship" : "Career", role.title); }} className="mt-6 inline-flex min-h-[52px] items-center gap-2 rounded-sm bg-[#f50919] px-6 font-bold text-white">Apply for this demo role <ArrowRight size={18} /></button>
          </div>
        </div>
      )}
    </main>
  );
}
