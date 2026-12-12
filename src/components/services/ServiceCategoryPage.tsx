import { Link } from 'react-router';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  FileText,
  Lightbulb,
  Phone,
} from 'lucide-react';
import Section from '../ui/Section';
import Breadcrumbs from '../ui/Breadcrumbs';
import { serviceCategories, type Category } from '../../data/yamlLoader';
import type { CategoryIndex } from '../../data/yamlLoader';
import { DID_YOU_KNOW } from '../../data/servicesShowcase';
import { EXISTING_GUIDES, FREE_GUIDES } from '../../lib/serviceGuides';
import * as LucideIcons from 'lucide-react';
import { cn } from '../../lib/utils';
import FreeTag from '../ui/FreeTag';

type Banner = {
  image: string;
  author: string;
  license: string;
  source: string;
};

const commons = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${file}`;

/** Wide banner photo for each topic, all from Wikimedia Commons. */
const TOPIC_BANNER: Record<string, Banner> = {
  // Health: no good photo of a Caloocan hospital or health centre on
  // Wikimedia Commons yet, so it uses the icon banner.
  'social-welfare': {
    image: '/images/services/banners/social.jpg',
    author: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    source: commons('Caloocan_City_Hall,_Mar_2026.jpg'),
  },
  education: {
    image: '/images/services/banners/education.jpg',
    author: 'Lord Ronnie Macabare',
    license: 'CC BY-SA 4.0',
    source: commons('Caloocan_High_School.jpg'),
  },
  business: {
    image: '/images/services/banners/business.jpg',
    author: 'Ralff Nestor Nacor',
    license: 'CC BY-SA 4.0',
    source: commons('Bagong_Silang_Public_Market,_Caloocan,_Mar_2025_(1).jpg'),
  },
  'garbage-waste-disposal': {
    image: '/images/services/banners/environment.jpg',
    author: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    source: commons(
      'NLEX_Balintawak,_Tullahan_River,_Libis_Baesa_drone_(Caloocan_City;_01-05-2026).jpg'
    ),
  },
  'disaster-preparedness': {
    image: '/images/services/banners/disaster.jpg',
    author: 'Judgefloro',
    license: 'CC0',
    source: commons('9230Complex_Caloocan_City_Hall_Landmarks_14.jpg'),
  },
  'housing-land-use': {
    image: '/images/services/banners/housing.jpg',
    author: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    source: commons(
      'Camarin_Caloocan,_Sacred_Heart_Village_drone_(Quezon_City;_03-07-2026).jpg'
    ),
  },
  'infrastructure-public-works': {
    image: '/images/services/banners/roads.jpg',
    author: 'Patrickroque01',
    license: 'CC BY-SA 4.0',
    source: commons(
      'EDSA-Monumento,_MacArthur_Highway_NB_drone_3_(Caloocan_City;_02-07-2026).jpg'
    ),
  },
};

/** "Did you know?" cards that belong with each topic. */
const TOPIC_CARDS: Record<string, string[]> = {
  'health-services': ['health-center', 'aics'],
  'social-welfare': ['senior-pwd', 'solo-parent', 'aics'],
  business: ['first-job'],
  'disaster-preparedness': ['aics'],
  'housing-land-use': ['barangay-justice'],
  'garbage-waste-disposal': ['barangay-justice'],
};

export default function ServiceCategoryPage({
  category,
  index,
}: {
  category: Category;
  index: CategoryIndex;
}) {
  const TopicIcon = LucideIcons[category.icon as keyof typeof LucideIcons] as
    LucideIcons.LucideIcon | undefined;
  const moment = TOPIC_BANNER[category.slug];
  const cards = DID_YOU_KNOW.filter(c =>
    (TOPIC_CARDS[category.slug] ?? []).includes(c.id)
  );
  const guides = index.pages.map(p => {
    const to = `/services/${category.slug}/${p.slug}`;
    return { ...p, to, ready: EXISTING_GUIDES.has(to) };
  });
  const ready = guides.filter(g => g.ready);
  const soon = guides.filter(g => !g.ready);
  const others = serviceCategories.categories.filter(
    c => c.slug !== category.slug
  );

  return (
    <>
      {/* Header */}
      <Section tint="white" className="pb-6 pt-6 md:pt-8">
        <Breadcrumbs
          className="mb-6"
          items={[
            { label: 'Home', href: '/' },
            { label: 'Services', href: '/services' },
            { label: category.category },
          ]}
        />
        <div
          className={cn(
            'relative flex min-h-[13rem] items-end overflow-hidden rounded-2xl sm:min-h-[15rem]',
            !moment && 'bg-gradient-to-br from-primary-700 to-primary-900'
          )}
        >
          {moment ? (
            <img
              src={moment.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              fetchPriority="high"
            />
          ) : (
            TopicIcon && (
              <TopicIcon
                aria-hidden="true"
                className="absolute -right-6 -top-6 h-48 w-48 text-white/10 sm:h-60 sm:w-60"
                strokeWidth={1.25}
              />
            )
          )}
          {moment && (
            <div className="absolute inset-0 bg-gradient-to-t from-primary-900/90 via-primary-900/50 to-primary-900/0" />
          )}
          <div className="relative w-full p-5 sm:p-8">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {category.category}
            </h1>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              {category.description}
            </p>
            {guides.length > 0 && (
              <p className="mt-3 text-sm text-white/75">
                {ready.length > 0 && (
                  <>
                    <span className="font-semibold text-white">
                      {ready.length} {ready.length === 1 ? 'guide' : 'guides'}
                    </span>{' '}
                    ready
                  </>
                )}
                {ready.length > 0 && soon.length > 0 && ' · '}
                {soon.length > 0 && `${soon.length} coming soon`}
              </p>
            )}
          </div>
          {moment && (
            <p className="absolute right-3 top-3 rounded bg-black/35 px-1.5 py-0.5 text-[10px] text-white/80 backdrop-blur-sm">
              Photo:{' '}
              <a
                href={moment.source}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                {moment.author}
              </a>
              , {moment.license}
            </p>
          )}
        </div>
      </Section>

      {/* Guides + sidebar */}
      <Section tint="gray" divider>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div>
            <>
              {ready.length > 0 && (
                <>
                  <h2 className="mb-3 font-heading text-lg font-semibold text-gray-900">
                    Guides
                  </h2>
                  <ol className="space-y-3">
                    {ready.map((g, i) => (
                      <li key={g.slug}>
                        <Link
                          to={g.to}
                          className="group flex gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-colors hover:border-primary-300 sm:p-5"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-700">
                            {i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold text-gray-900 group-hover:text-primary-700">
                              {g.name}
                              {FREE_GUIDES.has(g.to) && <FreeTag />}
                            </span>
                            {g.description && (
                              <span className="mt-1 block text-sm leading-relaxed text-gray-600">
                                {g.description}
                              </span>
                            )}
                            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-700">
                              Read the guide
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {soon.length > 0 && (
                <div className={cn(ready.length > 0 && 'mt-8')}>
                  <h2 className="mb-1 flex items-center gap-1.5 font-heading text-lg font-semibold text-gray-900">
                    <Clock
                      className="h-4 w-4 text-gray-400"
                      aria-hidden="true"
                    />
                    Coming soon
                  </h2>
                  <p className="mb-3 text-sm text-gray-500">
                    We haven&rsquo;t written these guides yet. Until then, ask
                    at your barangay hall or City Hall.
                  </p>
                  <ul className="divide-y divide-gray-200 rounded-xl border border-dashed border-gray-300 bg-white/60">
                    {soon.map(g => (
                      <li key={g.slug} className="px-4 py-3">
                        <span className="block text-sm font-medium text-gray-700">
                          {g.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-gray-600">
                    Know how one of these works in Caloocan?{' '}
                    <a
                      href="https://github.com/angelicatanagras/bettercaloocan"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary-700 hover:underline"
                    >
                      Help us write it
                    </a>
                    .
                  </p>
                </div>
              )}
            </>
          </div>

          <aside className="space-y-4">
            {cards.map(c => (
              <div
                key={c.id}
                className="rounded-xl border border-gray-200 bg-white p-4"
              >
                <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#8a5a00]">
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  Did you know?
                </p>
                <h3 className="font-heading font-semibold leading-snug text-gray-900">
                  {c.title}
                  {c.free && <FreeTag className="ml-2" />}
                </h3>
                <p className="mt-1.5 text-sm text-gray-600">{c.body}</p>
                <p className="mt-2 text-sm text-gray-800">
                  <span className="font-semibold">How: </span>
                  {c.howTo}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Source:{' '}
                  {c.sources.map((s, i) => (
                    <span key={s.url}>
                      {i > 0 && ' · '}
                      {s.url.startsWith('/') ? (
                        <Link to={s.url} className="underline">
                          {s.label}
                        </Link>
                      ) : (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline"
                        >
                          {s.label}
                        </a>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            ))}

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <h3 className="mb-2 flex items-center gap-1.5 font-heading font-semibold text-gray-900">
                <Phone
                  className="h-4 w-4 text-primary-600"
                  aria-hidden="true"
                />
                Need help right now?
              </h3>
              <p className="text-sm text-gray-600">
                For emergencies, call <strong>911</strong>. For other government
                concerns, call the <strong>8888</strong> citizens' hotline.
              </p>
              <a
                href="https://bettergov.ph/philippines/hotlines"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline"
              >
                All hotlines
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <nav
              aria-label="Other service topics"
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <h3 className="mb-2 flex items-center gap-1.5 font-heading font-semibold text-gray-900">
                <FileText
                  className="h-4 w-4 text-primary-600"
                  aria-hidden="true"
                />
                Other topics
              </h3>
              <ul className="space-y-1.5 text-sm">
                {others.map(o => (
                  <li key={o.slug}>
                    <Link
                      to={`/services/${o.slug}`}
                      className="text-gray-700 hover:text-primary-700 hover:underline"
                    >
                      {o.category}
                    </Link>
                  </li>
                ))}
                <li className="pt-1">
                  <Link
                    to="/services"
                    className="font-semibold text-primary-700 hover:underline"
                  >
                    All services
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>
        </div>
      </Section>
    </>
  );
}
