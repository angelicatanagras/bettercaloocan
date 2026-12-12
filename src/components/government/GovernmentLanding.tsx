import { Link } from 'react-router';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  ChartColumn,
  FileText,
  Gavel,
  HeartPulse,
  Landmark,
  Leaf,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Section from '../ui/Section';
import Breadcrumbs from '../ui/Breadcrumbs';
import { cn } from '../../lib/utils';
import {
  COUNCIL,
  COUNCIL_SOURCE,
  OFFICE_GROUPS,
  TERM,
  TRUNKLINE,
  type OfficeGroup,
} from '../../data/cityGovernment';
import executive from '../../../content/government/departments/executive.json';

const GROUP_ICON: Record<OfficeGroup['icon'], LucideIcon> = {
  Briefcase,
  HeartPulse,
  Leaf,
  Megaphone,
};

const TONE: Record<OfficeGroup['tone'], string> = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  sky: 'bg-sky-50 text-sky-700 ring-sky-100',
  teal: 'bg-teal-50 text-teal-700 ring-teal-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
};

const DISTRICT_TONE = [
  'bg-sky-50 text-sky-800',
  'bg-amber-50 text-amber-800',
  'bg-emerald-50 text-emerald-800',
];

const FACTS = [
  { value: '1.71M', label: 'residents (2024 census)' },
  { value: '193', label: 'barangays' },
  { value: '3', label: 'legislative districts' },
  { value: '24', label: 'city councilors' },
];

const RECORDS: { label: string; note: string; to: string; icon: LucideIcon }[] =
  [
    {
      label: 'Executive department',
      note: 'The Mayor and Vice Mayor’s offices',
      to: '/government/departments/executive',
      icon: Landmark,
    },
    {
      label: 'Ordinances and resolutions',
      note: 'Local laws passed by the council',
      to: '/government/guides-and-regulations/ordinances',
      icon: Gavel,
    },
    {
      label: 'City budget',
      note: 'Where the city’s money goes',
      to: '/budget',
      icon: Wallet,
    },
    {
      label: 'City projects',
      note: 'Public works and their status',
      to: '/government/reports-and-statistics/projects',
      icon: Building2,
    },
    {
      label: 'Population and statistics',
      note: 'Census figures for Caloocan',
      to: '/government/reports-and-statistics/statistics',
      icon: ChartColumn,
    },
    {
      label: 'Transparency documents',
      note: 'Full disclosure and FOI records',
      to: '/government/transparency-documents/overview',
      icon: FileText,
    },
  ];

function initials(name: string) {
  const parts = name.replace(/^Atty\.\s*/, '').split(' ');
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function GovernmentLanding() {
  const leaders = [
    {
      role: 'City Mayor',
      name: executive.MAYOR,
      does: 'Heads the city government: runs city offices and services, and signs or vetoes the ordinances the council passes.',
    },
    {
      role: 'City Vice Mayor',
      name: executive.VICE_MAYOR,
      does: 'Presides over the City Council, and takes over as mayor if the office becomes vacant.',
    },
  ];

  return (
    <>
      {/* Hero */}
      <Section tint="accent" className="pb-12 pt-6 md:pt-8">
        <Breadcrumbs
          className="mb-6"
          items={[{ label: 'Home', href: '/' }, { label: 'Government' }]}
        />
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <div>
            <p className="mb-3 font-heading text-xs font-semibold uppercase tracking-widest text-gray-500">
              City government · {TERM}
            </p>
            <h1 className="max-w-2xl text-balance font-heading text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-5xl">
              Who runs Caloocan, and who to call.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-600">
              Meet your elected officials, find your district’s councilors, and
              reach the city offices that handle everyday concerns.
            </p>
            <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {FACTS.map(f => (
                <div
                  key={f.label}
                  className="rounded-xl border border-accent-100 bg-white px-4 py-3 shadow-sm"
                >
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="font-heading text-2xl font-bold text-gray-900">
                    {f.value}
                  </dd>
                  <dd className="text-xs leading-snug text-gray-500">
                    {f.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="relative">
            <img
              src="/images/services/banners/social.jpg"
              alt="Caloocan City Hall"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md ring-1 ring-black/5"
            />
            <figcaption className="mt-1.5 text-[10px] text-gray-500">
              Caloocan City Hall. Photo:{' '}
              <a
                href="https://commons.wikimedia.org/wiki/File:Caloocan_City_Hall,_Mar_2026.jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-gray-600"
              >
                Ralff Nestor Nacor
              </a>
              , CC BY-SA 4.0
            </figcaption>
          </figure>
        </div>
      </Section>

      {/* Leaders */}
      <Section tint="gray" divider>
        <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-gray-500">
          Executive
        </p>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          City leadership
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {leaders.map(l => (
            <article
              key={l.role}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6"
            >
              <span className="self-start rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-600">
                {l.role}
              </span>
              <h3 className="mt-3 font-heading text-xl font-bold text-gray-900">
                {l.name}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                {l.does}
              </p>
              <a
                href={`tel:${TRUNKLINE.tel}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gray-800 hover:text-primary-700"
              >
                <Phone className="h-4 w-4 text-gray-400" aria-hidden="true" />
                City Hall trunkline {TRUNKLINE.number}
              </a>
            </article>
          ))}
          <a
            href="#council"
            className="group flex flex-col rounded-2xl bg-gray-900 p-6 text-white transition-colors hover:bg-gray-800"
          >
            <span className="self-start rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/80">
              Legislative
            </span>
            <h3 className="mt-3 font-heading text-xl font-bold">
              City Council
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-white/70">
              The Sangguniang Panlungsod: 24 councilors, 8 from each district,
              who pass city ordinances and approve the yearly budget.
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium">
              See your councilors
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>
      </Section>

      {/* Council */}
      <Section tint="white" divider id="council">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-gray-500">
              Sangguniang Panlungsod · {TERM}
            </p>
            <h2 className="font-heading text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Your councilors, by district
            </h2>
            <p className="mt-2 max-w-xl text-gray-600">
              Each district elects 8 councilors. Not sure which district you’re
              in? Your barangay number tells you.
            </p>
          </div>
          <Link
            to="/barangays"
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm font-medium text-gray-800 hover:border-gray-300 hover:bg-gray-50"
          >
            <MapPin className="h-4 w-4 text-gray-500" aria-hidden="true" />
            Find my district
          </Link>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {COUNCIL.map((d, i) => (
            <section
              key={d.district}
              className="rounded-2xl border border-gray-200 bg-white"
              aria-labelledby={`district-${d.district}`}
            >
              <header className="border-b border-gray-100 px-5 py-4">
                <h3
                  id={`district-${d.district}`}
                  className="font-heading text-lg font-bold text-gray-900"
                >
                  District {d.district}
                </h3>
                <p className="text-sm text-gray-500">
                  {d.area} · {d.barangays} barangays
                </p>
              </header>
              <ul className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-2 lg:grid-cols-1">
                {d.councilors.map(name => (
                  <li
                    key={name}
                    className="flex items-center gap-3 rounded-lg px-2 py-1.5"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                        DISTRICT_TONE[i]
                      )}
                    >
                      {initials(name)}
                    </span>
                    <span className="text-[15px] text-gray-800">{name}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-4 text-xs text-gray-400">
          Names as they appeared on the May 2025 ballot, listed alphabetically.
          The Vice Mayor presides over the council. Source:{' '}
          <a
            href={COUNCIL_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-gray-600"
          >
            {COUNCIL_SOURCE.label}
          </a>
          .
        </p>
      </Section>

      {/* Offices */}
      <Section tint="gray" divider>
        <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-gray-500">
          City offices
        </p>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Who to call for what
        </h2>
        <p className="mt-2 max-w-xl text-gray-600">
          Direct lines for the offices residents contact most. For anything
          else, call City Hall at{' '}
          <a
            href={`tel:${TRUNKLINE.tel}`}
            className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-2 hover:decoration-gray-500"
          >
            {TRUNKLINE.number}
          </a>
          .
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm">
          <span className="font-semibold text-gray-900">Emergency?</span>
          <a href="tel:911" className="text-gray-700 hover:text-gray-900">
            Police, fire, ambulance:{' '}
            <span className="font-semibold text-gray-900">911</span>
          </a>
          <a href="tel:8888" className="text-gray-700 hover:text-gray-900">
            Government complaints:{' '}
            <span className="font-semibold text-gray-900">8888</span>
          </a>
        </div>

        <div className="mt-8 space-y-8">
          {OFFICE_GROUPS.map(g => {
            const Icon = GROUP_ICON[g.icon];
            return (
              <div key={g.id}>
                <h3 className="mb-3 flex items-center gap-2 font-heading text-base font-semibold text-gray-900">
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-inset',
                      TONE[g.tone]
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {g.title}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.offices.map(o => (
                    <article
                      key={o.name}
                      className="flex flex-col rounded-xl border border-gray-200 bg-white p-5"
                    >
                      <h4 className="font-semibold leading-snug text-gray-900">
                        {o.name}
                        {o.short && (
                          <span className="font-normal text-gray-400">
                            {' '}
                            ({o.short})
                          </span>
                        )}
                      </h4>
                      <p className="mt-1 text-sm text-gray-600">{o.callFor}</p>
                      <ul className="mt-3 flex-1 space-y-1 text-sm">
                        {o.phones.map(p => (
                          <li
                            key={p.number}
                            className="flex items-center gap-2 text-gray-800"
                          >
                            <Phone
                              className="h-3.5 w-3.5 shrink-0 text-gray-400"
                              aria-hidden="true"
                            />
                            {p.label && (
                              <span className="text-gray-500">{p.label}</span>
                            )}
                            {p.tel ? (
                              <a
                                href={`tel:${p.tel}`}
                                className="font-medium hover:text-primary-700"
                              >
                                {p.number}
                              </a>
                            ) : (
                              <span className="font-medium">{p.number}</span>
                            )}
                          </li>
                        ))}
                        {o.email && (
                          <li className="flex items-center gap-2 text-gray-800">
                            <Mail
                              className="h-3.5 w-3.5 shrink-0 text-gray-400"
                              aria-hidden="true"
                            />
                            <a
                              href={`mailto:${o.email}`}
                              className="break-all hover:text-primary-700"
                            >
                              {o.email}
                            </a>
                          </li>
                        )}
                      </ul>
                      {o.guide && (
                        <Link
                          to={o.guide.to}
                          className="group mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary-700"
                        >
                          {o.guide.label}
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Records */}
      <Section tint="white" divider>
        <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-gray-500">
          Records and reports
        </p>
        <h2 className="font-heading text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Look into how the city works
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RECORDS.map(r => (
            <li key={r.to}>
              <Link
                to={r.to}
                className="group flex h-full items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-gray-300 hover:bg-gray-50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-700">
                  <r.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-gray-900">
                    {r.label}
                  </span>
                  <span className="block text-sm text-gray-500">{r.note}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 group-hover:text-gray-600" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex items-center gap-2 text-sm text-gray-500">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Looking for a service instead?{' '}
          <Link
            to="/services"
            className="font-medium text-primary-700 hover:underline"
          >
            Browse city services
          </Link>
        </p>
      </Section>
    </>
  );
}
