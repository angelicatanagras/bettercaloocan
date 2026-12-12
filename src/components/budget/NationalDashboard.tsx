import { useEffect, useId, useMemo, useState } from 'react';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { ArrowDown, ArrowUp, ExternalLink, Search, X } from 'lucide-react';
import { Banner } from '@bettergov/kapwa/banner';
import {
  BUDGET_SITE_URL,
  getCaloocanNationalProjects,
  formatPeso,
  formatPesoShort,
  type NationalProjectsResult,
} from '../../lib/budgetApi';
import {
  DISTRICT_LABELS,
  PROJECT_TYPES,
  analyzeProjects,
  groupBy,
  groupValue,
  type AnalyzedProject,
  type Group,
  type Measure,
} from '../../lib/budgetAnalysis';
import { cn } from '../../lib/utils';
import BarList, { type BarItem } from './BarList';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import StatTile from './StatTile';

const MEASURES: { key: Measure; label: string }[] = [
  { key: 'house', label: 'House bill amount' },
  { key: 'nep', label: "President's proposal" },
  { key: 'count', label: 'Number of projects' },
];

const filterParsers = {
  q: parseAsString.withDefault(''),
  type: parseAsString,
  district: parseAsString,
  barangay: parseAsString,
  status: parseAsString,
  measure: parseAsStringLiteral(['house', 'nep', 'count'] as const).withDefault(
    'house'
  ),
};

type Dimension = 'type' | 'district' | 'barangay' | 'status';
type SortKey = 'title' | 'type' | 'barangay' | 'nep' | 'house' | 'status';

const MOBILE_SORTS: { value: string; label: string }[] = [
  { value: 'house:desc', label: 'House bill, highest first' },
  { value: 'nep:desc', label: 'Proposal (NEP), highest first' },
  { value: 'house:asc', label: 'House bill, lowest first' },
  { value: 'title:asc', label: 'Project name, A–Z' },
  { value: 'barangay:asc', label: 'Barangay' },
  { value: 'type:asc', label: 'Type of work' },
];

const PAGE_SIZE = 15;

const barangayLabel = (b: string) => `Barangay ${b}`;
const barangaySort = (a: string, b: string) =>
  parseInt(a) - parseInt(b) || a.localeCompare(b);

export default function NationalDashboard() {
  const [result, setResult] = useState<NationalProjectsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useQueryStates(filterParsers);
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: 'house',
    desc: true,
  });
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    let active = true;
    getCaloocanNationalProjects()
      .then(data => active && setResult(data))
      .catch(err => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load data');
      });
    return () => {
      active = false;
    };
  }, []);

  const projects = useMemo(
    () => (result ? analyzeProjects(result.projects) : []),
    [result]
  );

  const measure = filters.measure;
  const format = (v: number) =>
    measure === 'count' ? v.toLocaleString() : formatPesoShort(v);

  // Each chart applies every filter except its own, so its bars stay
  // visible (with the chosen one highlighted) while the rest narrow down.
  const matches = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return (p: AnalyzedProject, except?: Dimension) =>
      (!q || p.title.toLowerCase().includes(q)) &&
      (except === 'type' || !filters.type || p.type === filters.type) &&
      (except === 'district' ||
        !filters.district ||
        p.district === filters.district) &&
      (except === 'barangay' ||
        !filters.barangay ||
        p.barangays.includes(filters.barangay)) &&
      (except === 'status' ||
        !filters.status ||
        p.status_label === filters.status);
  }, [filters]);

  const filtered = useMemo(
    () => projects.filter(p => matches(p)),
    [projects, matches]
  );

  const chartItems = (
    except: Dimension,
    keysOf: (p: AnalyzedProject) => string[],
    labelOf: (key: string) => string = k => k
  ): BarItem[] =>
    groupBy(
      projects.filter(p => matches(p, except)),
      keysOf
    ).map((g: Group) => ({
      key: g.key,
      label: labelOf(g.key),
      value: groupValue(g, measure),
      details: [
        `${g.count} project${g.count === 1 ? '' : 's'}`,
        `House bill: ${formatPesoShort(g.house)}`,
        `Proposal (NEP): ${formatPesoShort(g.nep)}`,
      ],
    }));

  const totals = useMemo(
    () => ({
      count: filtered.length,
      nep: filtered.reduce((s, p) => s + (p.nep_php ?? 0), 0),
      house: filtered.reduce((s, p) => s + (p.hgab3_php ?? 0), 0),
    }),
    [filtered]
  );

  const sortedRows = useMemo(() => {
    const value = (p: AnalyzedProject): string | number => {
      switch (sort.key) {
        case 'nep':
          return p.nep_php ?? -1;
        case 'house':
          return p.hgab3_php ?? -1;
        case 'barangay':
          return parseInt(p.barangays[0] ?? '9999');
        case 'type':
          return p.type;
        case 'status':
          return p.status_label ?? '';
        default:
          return p.title;
      }
    };
    return [...filtered].sort((a, b) => {
      const va = value(a);
      const vb = value(b);
      const cmp =
        typeof va === 'number' && typeof vb === 'number'
          ? va - vb
          : String(va).localeCompare(String(vb));
      return sort.desc ? -cmp : cmp;
    });
  }, [filtered, sort]);

  const barangayOptions = useMemo(
    () => [...new Set(projects.flatMap(p => p.barangays))].sort(barangaySort),
    [projects]
  );
  const statusOptions = useMemo(
    () =>
      [...new Set(projects.map(p => p.status_label ?? ''))]
        .filter(Boolean)
        .sort(),
    [projects]
  );

  const anyFilter = Boolean(
    filters.q ||
    filters.type ||
    filters.district ||
    filters.barangay ||
    filters.status
  );

  const setFilter = (patch: Partial<typeof filters>) => {
    setVisible(PAGE_SIZE);
    void setFilters(patch);
  };

  if (error) {
    return (
      <Banner
        type="error"
        title="Could not load national budget data"
        description={`${error}. You can browse the data directly at ${BUDGET_SITE_URL}.`}
        icon
      />
    );
  }

  if (!result) {
    return <Banner type="info" description="Loading national budget data..." />;
  }

  const delta = totals.house - totals.nep;
  const measureLabel = MEASURES.find(m => m.key === measure)!.label;

  return (
    <div className="space-y-4">
      {/* One filter row scopes every number, chart and table below it */}
      <div className="rounded-lg border border-gray-200 bg-white p-3 sm:p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="relative min-w-[14rem] flex-1">
            <span className="mb-1 block text-xs font-medium text-gray-600">
              Search
            </span>
            <Search className="absolute bottom-2.5 left-3 h-4 w-4 text-gray-400" />
            <input
              type="search"
              value={filters.q}
              onChange={e => setFilter({ q: e.target.value })}
              placeholder="Road, street, subdivision..."
              className="w-full rounded-md border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </label>
          <FilterSelect
            label="Type of work"
            value={filters.type}
            options={PROJECT_TYPES.map(t => ({ value: t, label: t }))}
            onChange={type => setFilter({ type })}
          />
          <FilterSelect
            label="District"
            value={filters.district}
            options={DISTRICT_LABELS.map(d => ({ value: d, label: d }))}
            onChange={district => setFilter({ district })}
          />
          <FilterSelect
            label="Barangay"
            value={filters.barangay}
            options={barangayOptions.map(b => ({
              value: b,
              label: barangayLabel(b),
            }))}
            onChange={barangay => setFilter({ barangay })}
          />
          <FilterSelect
            label="Proposal vs House bill"
            value={filters.status}
            options={statusOptions.map(s => ({ value: s, label: s }))}
            onChange={status => setFilter({ status })}
          />
          {anyFilter && (
            <button
              type="button"
              onClick={() =>
                setFilter({
                  q: '',
                  type: null,
                  district: null,
                  barangay: null,
                  status: null,
                })
              }
              className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-gray-600">Show charts by</span>
          <div
            role="radiogroup"
            aria-label="Show charts by"
            className="inline-flex rounded-md border border-gray-300 p-0.5"
          >
            {MEASURES.map(m => (
              <button
                key={m.key}
                type="button"
                role="radio"
                aria-checked={measure === m.key}
                onClick={() => setFilter({ measure: m.key })}
                className={cn(
                  'rounded px-3 py-1 text-sm',
                  measure === m.key
                    ? 'bg-primary-600 font-medium text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label="Projects"
          value={totals.count.toLocaleString()}
          note={anyFilter ? `of ${projects.length} in Caloocan` : 'in Caloocan'}
        />
        <StatTile
          label="House bill (3rd reading)"
          value={formatPesoShort(totals.house)}
        />
        <StatTile
          label="President's proposal (NEP)"
          value={formatPesoShort(totals.nep)}
        />
        <StatTile
          label="House bill vs proposal"
          value={`${delta >= 0 ? '+' : '−'}${formatPesoShort(Math.abs(delta))}`}
          note="Two versions of one budget, not added together"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarList
          title={`${measureLabel} by type of work`}
          subtitle="Click a bar to filter. Types are read from project titles."
          items={chartItems('type', p => [p.type])}
          format={format}
          selectedKey={filters.type}
          onSelect={type => setFilter({ type })}
        />
        <BarList
          title={`${measureLabel} by district`}
          subtitle="From the barangay named in each title."
          items={chartItems('district', p => [p.district])}
          format={format}
          selectedKey={filters.district}
          onSelect={district => setFilter({ district })}
        />
        <BarList
          title={`${measureLabel} by barangay`}
          subtitle="Click a barangay to see only its projects."
          items={chartItems('barangay', p => p.barangays, barangayLabel)}
          format={format}
          limit={8}
          selectedKey={filters.barangay}
          onSelect={barangay => setFilter({ barangay })}
          footnote="A project that names more than one barangay is counted in each."
        />
        <BarList
          title={`${measureLabel} by proposal vs House bill`}
          subtitle="How each project changed between the President's proposal and the House version."
          items={chartItems('status', p =>
            p.status_label ? [p.status_label] : []
          )}
          format={format}
          selectedKey={filters.status}
          onSelect={status => setFilter({ status })}
          footnote="A change between versions is not by itself a sign of wrongdoing."
        />
      </div>

      <div className="rounded-lg border border-gray-200 bg-white">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4 sm:px-5">
          <h3 className="font-heading text-base font-semibold text-gray-900">
            Projects
          </h3>
          <p className="text-sm text-gray-600" aria-live="polite">
            Showing {Math.min(visible, sortedRows.length)} of{' '}
            {sortedRows.length}
          </p>
        </div>
        <div className="mt-3 flex items-center gap-2 px-4 md:hidden">
          <span id="mobile-sort-label" className="text-xs text-gray-600">
            Sort by
          </span>
          <Select
            value={`${sort.key}:${sort.desc ? 'desc' : 'asc'}`}
            onValueChange={v => {
              const [key, dir] = v.split(':');
              setSort({ key: key as SortKey, desc: dir === 'desc' });
            }}
          >
            <SelectTrigger
              aria-labelledby="mobile-sort-label"
              className="h-8 flex-1 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MOBILE_SORTS.map(o => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <ul className="mt-3 divide-y divide-gray-100 border-t border-gray-200 md:hidden">
          {sortedRows.slice(0, visible).map(p => (
            <li key={`${p.dataset}-${p.id}`} className="px-4 py-3">
              {p.url ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm leading-snug text-primary-700 hover:underline"
                >
                  {p.title}
                  <ExternalLink className="ml-1 inline h-3 w-3" />
                </a>
              ) : (
                <p className="text-sm leading-snug text-gray-900">{p.title}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">
                {p.type}
                {p.barangays.length > 0 && ` · Brgy. ${p.barangays.join(', ')}`}
                {p.status_label && ` · ${p.status_label}`}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-gray-500">Proposal (NEP)</dt>
                  <dd className="font-semibold tabular-nums text-gray-900">
                    {formatPeso(p.nep_php)}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">House bill</dt>
                  <dd className="font-semibold tabular-nums text-gray-900">
                    {formatPeso(p.hgab3_php)}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="min-w-full text-sm">
            <thead className="border-y border-gray-200 bg-gray-50 text-left text-gray-700">
              <tr>
                <SortHeader
                  label="Project"
                  k="title"
                  sort={sort}
                  set={setSort}
                />
                <SortHeader label="Type" k="type" sort={sort} set={setSort} />
                <SortHeader
                  label="Barangay"
                  k="barangay"
                  sort={sort}
                  set={setSort}
                />
                <SortHeader
                  label="Proposal (NEP)"
                  k="nep"
                  sort={sort}
                  set={setSort}
                  numeric
                />
                <SortHeader
                  label="House bill"
                  k="house"
                  sort={sort}
                  set={setSort}
                  numeric
                />
                <SortHeader
                  label="Proposal vs House"
                  k="status"
                  sort={sort}
                  set={setSort}
                />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedRows.slice(0, visible).map(p => (
                <tr key={`${p.dataset}-${p.id}`} className="align-top">
                  <td className="max-w-md px-4 py-3">
                    {p.url ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-700 hover:underline"
                      >
                        {p.title}
                        <ExternalLink className="ml-1 inline h-3 w-3" />
                      </a>
                    ) : (
                      p.title
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.type}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-gray-600">
                    {p.barangays.length ? p.barangays.join(', ') : 'Not stated'}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                    {formatPeso(p.nep_php)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                    {formatPeso(p.hgab3_php)}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {p.status_label ?? 'Not stated'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible < sortedRows.length && (
          <div className="p-4">
            <button
              type="button"
              onClick={() => setVisible(v => v + PAGE_SIZE)}
              className="rounded-md border border-primary-600 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50"
            >
              Show more projects
            </button>
          </div>
        )}
      </div>

      <div className="space-y-3 text-xs text-gray-500">
        {result.notice && <p>{result.notice}</p>}
        {result.disclaimers
          .filter(d => !result.notice?.includes(d.body))
          .map(d => (
            <p key={d.id}>
              <strong>{d.title}</strong> {d.body}{' '}
              <a
                href={d.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Read more
              </a>
            </p>
          ))}
        <p>
          Projects are found by searching national budget documents for
          "Caloocan" within NCR, because the source data does not tag projects
          by city. Type of work, barangay and district are read from each
          project's title; a project whose title names no barangay is listed as
          "Not stated in title".
        </p>
        <p>
          Data: People's Budget Coalition × BetterGov.PH,{' '}
          <a
            href={BUDGET_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            budget.bettergov.ph
          </a>
          , from DBM and House of Representatives publications.
        </p>
      </div>
    </div>
  );
}

const ALL = '__all__';

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: { value: string; label: string }[];
  onChange: (value: string | null) => void;
}) {
  const id = useId();
  return (
    <div className="w-[calc(50%-0.375rem)] sm:w-44">
      <span id={id} className="mb-1 block text-xs font-medium text-gray-600">
        {label}
      </span>
      <Select
        value={value ?? ALL}
        onValueChange={v => onChange(v === ALL ? null : v)}
      >
        <SelectTrigger
          aria-labelledby={id}
          className={cn(value && 'border-primary-500 font-medium')}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          <SelectItem value={ALL}>All</SelectItem>
          {options.map(o => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function SortHeader({
  label,
  k,
  sort,
  set,
  numeric,
}: {
  label: string;
  k: SortKey;
  sort: { key: SortKey; desc: boolean };
  set: (s: { key: SortKey; desc: boolean }) => void;
  numeric?: boolean;
}) {
  const active = sort.key === k;
  const Icon = sort.desc ? ArrowDown : ArrowUp;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.desc ? 'descending' : 'ascending') : 'none'}
      className={cn('px-4 py-2 font-semibold', numeric && 'text-right')}
    >
      <button
        type="button"
        onClick={() =>
          set({ key: k, desc: active ? !sort.desc : Boolean(numeric) })
        }
        className={cn(
          'inline-flex items-center gap-1 hover:text-primary-700',
          active && 'text-primary-700'
        )}
      >
        {label}
        {active && <Icon className="h-3.5 w-3.5" />}
      </button>
    </th>
  );
}
