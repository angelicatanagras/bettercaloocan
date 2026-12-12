import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Lightbulb, Search } from 'lucide-react';
import Section from '../ui/Section';
import Breadcrumbs from '../ui/Breadcrumbs';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import { serviceCategories, getCategoryIndexSync } from '../../data/yamlLoader';
import {
  DID_YOU_KNOW,
  LIFE_MOMENTS,
  QUICK_PICKS,
  type MomentItem,
} from '../../data/servicesShowcase';
import { cn } from '../../lib/utils';
import FreeTag from '../ui/FreeTag';
import { EXISTING_GUIDES, FREE_GUIDES } from '../../lib/serviceGuides';

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.add('ring-2', 'ring-primary-400');
  window.setTimeout(
    () => el.classList.remove('ring-2', 'ring-primary-400'),
    1600
  );
}

export default function ServicesLanding() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  return (
    <>
      {/* 1. What do you need to do? */}
      <Section tint="white" className="pb-8">
        <Breadcrumbs className="mb-6" />
        <Heading className="mb-3">What do you need to do?</Heading>
        <Text className="mb-5 max-w-2xl text-gray-600">
          Find a service by what&rsquo;s happening in your life, not by which
          office runs it.
        </Text>
        <form
          role="search"
          className="flex max-w-2xl gap-2"
          onSubmit={e => {
            e.preventDefault();
            const q = query.trim();
            navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
          }}
        >
          <label htmlFor="services-search" className="sr-only">
            Search services
          </label>
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="services-search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="e.g. business permit, scholarship, senior ID"
              className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-primary-600 px-4 text-sm font-semibold text-white hover:bg-primary-700"
          >
            Search
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {QUICK_PICKS.map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => scrollToId(p.target)}
              className="rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-primary-400 hover:text-primary-700"
            >
              {p.label}
            </button>
          ))}
        </div>
      </Section>

      {/* 2. Did you know? */}
      <Section tint="gray" divider>
        <p className="mb-2 flex items-center gap-1.5 font-heading text-xs font-semibold uppercase tracking-widest text-primary-500">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          Did you know?
        </p>
        <Heading level={2} className="mb-2">
          Things many residents don&rsquo;t know they can get
        </Heading>
        <Text className="mb-6 max-w-2xl text-gray-600">
          Each one comes from a national law or programme that applies in
          Caloocan. Sources are linked on every card.
        </Text>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DID_YOU_KNOW.map(c => (
            <article
              key={c.id}
              id={c.id}
              className="flex scroll-mt-28 flex-col rounded-xl border border-gray-200 bg-white p-5 transition-shadow"
            >
              <div className="mb-2 flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-[#fdf3dc] px-2 py-0.5 text-[11px] font-semibold text-[#8a5a00]">
                  {c.tag}
                </span>
                {c.free && <FreeTag />}
              </div>
              <h3 className="font-heading text-lg font-semibold leading-snug text-gray-900">
                {c.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600">{c.body}</p>
              <p className="mt-3 border-l-2 border-primary-200 pl-3 text-sm text-gray-800">
                <span className="font-semibold">How: </span>
                {c.howTo}
              </p>
              <p className="mt-auto pt-4 text-xs text-gray-500">
                Source:{' '}
                {c.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ' · '}
                    {s.url.startsWith('/') ? (
                      <Link
                        to={s.url}
                        className="underline hover:text-gray-700"
                      >
                        {s.label}
                      </Link>
                    ) : (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-gray-700"
                      >
                        {s.label}
                      </a>
                    )}
                  </span>
                ))}
              </p>
            </article>
          ))}
        </div>
      </Section>

      {/* 3. Life moments */}
      <Section tint="white" divider>
        <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-primary-500">
          By situation
        </p>
        <Heading level={2} className="mb-6">
          Start from what&rsquo;s happening
        </Heading>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {LIFE_MOMENTS.map(m => (
            <article
              key={m.id}
              id={m.id}
              className="flex scroll-mt-28 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
                <img
                  src={m.image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{ objectPosition: m.focus }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/20 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="font-heading text-xl font-semibold text-white">
                    {m.title}
                  </h3>
                  <p className="text-sm text-white/85">{m.blurb}</p>
                </div>
              </div>
              <ul className="flex-1 divide-y divide-gray-100 px-4 py-1">
                {m.items.map(item => (
                  <MomentRow key={item.label} item={item} />
                ))}
              </ul>
              <p className="px-4 pb-3 text-[10px] text-gray-400">
                Photo:{' '}
                <a
                  href={m.credit.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-gray-600"
                >
                  {m.credit.author}
                </a>
                , {m.credit.license}, via Wikimedia Commons
              </p>
            </article>
          ))}
        </div>
      </Section>

      {/* 4. Everything, A–Z by topic */}
      <Section tint="gray" divider>
        <Heading level={2} className="mb-2">
          All services by topic
        </Heading>
        <Text className="mb-6 max-w-2xl text-gray-600">
          Topics without a guide yet are marked &ldquo;soon&rdquo;. Know how one
          works in Caloocan?{' '}
          <a
            href="https://github.com/angelicatanagras/bettercaloocan"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary-700 hover:underline"
          >
            Help us write it
          </a>
          .
        </Text>
        <div className="columns-1 gap-8 sm:columns-2 lg:columns-3">
          {serviceCategories.categories.map(cat => {
            const pages = getCategoryIndexSync(cat.slug).pages;
            return (
              <div key={cat.slug} className="mb-6 break-inside-avoid">
                <h3 className="mb-1.5 font-heading text-sm font-semibold uppercase tracking-wide text-gray-500">
                  {cat.category}
                </h3>
                <ul className="space-y-1">
                  {pages.map(p => {
                    const path = `/services/${cat.slug}/${p.slug}`;
                    const ready = EXISTING_GUIDES.has(path);
                    return (
                      <li key={p.slug} className="text-sm">
                        {ready ? (
                          <>
                            <Link
                              to={path}
                              className="text-gray-800 hover:text-primary-700 hover:underline"
                            >
                              {p.name}
                            </Link>
                            {FREE_GUIDES.has(path) && (
                              <FreeTag className="ml-1.5" />
                            )}
                          </>
                        ) : (
                          <span className="text-gray-400">
                            {p.name}{' '}
                            <span className="rounded bg-gray-200/70 px-1 text-[10px] font-medium text-gray-500">
                              soon
                            </span>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
}

function MomentRow({ item }: { item: MomentItem }) {
  const base = 'flex items-center justify-between gap-3 py-2.5 text-sm';
  if (item.to && EXISTING_GUIDES.has(item.to)) {
    return (
      <li>
        <Link
          to={item.to}
          className={cn(base, 'group text-gray-800 hover:text-primary-700')}
        >
          <span className="flex flex-wrap items-center gap-2">
            {item.label}
            {FREE_GUIDES.has(item.to) && <FreeTag />}
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 group-hover:text-primary-600" />
        </Link>
      </li>
    );
  }
  if (item.card) {
    const card = item.card;
    return (
      <li>
        <button
          type="button"
          onClick={() => scrollToId(card)}
          className={cn(
            base,
            'group w-full text-left text-gray-800 hover:text-primary-700'
          )}
        >
          {item.label}
          <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#8a5a00]">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Did you know
          </span>
        </button>
      </li>
    );
  }
  return (
    <li className={cn(base, 'text-gray-400')}>
      {item.label}
      <span className="shrink-0 text-[11px]">Guide soon</span>
    </li>
  );
}
