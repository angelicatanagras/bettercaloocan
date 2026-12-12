import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Banner } from '@bettergov/kapwa/banner';
import { Card, CardContent } from '@bettergov/kapwa/card';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import {
  BUDGET_SITE_URL,
  NATIONAL_DATASETS,
  fetchCaloocanNationalProjects,
  formatPeso,
  formatPesoShort,
  type NationalDatasetKey,
  type NationalProjectsResult,
} from '../../lib/budgetApi';

const PAGE_SIZE = 20;

type DatasetFilter = 'all' | NationalDatasetKey;

function sumOf(values: (number | null)[]) {
  return values.reduce<number>((sum, v) => sum + (v ?? 0), 0);
}

export default function NationalFundsSection() {
  const [result, setResult] = useState<NationalProjectsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [dataset, setDataset] = useState<DatasetFilter>('all');
  const [visible, setVisible] = useState(PAGE_SIZE);

  useEffect(() => {
    const controller = new AbortController();
    fetchCaloocanNationalProjects(controller.signal)
      .then(setResult)
      .catch(err => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Could not load data');
      });
    return () => controller.abort();
  }, []);

  const filtered = useMemo(() => {
    if (!result) return [];
    const q = query.trim().toLowerCase();
    return result.projects
      .filter(p => dataset === 'all' || p.dataset === dataset)
      .filter(
        p =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          (p.program ?? '').toLowerCase().includes(q)
      )
      .sort(
        (a, b) =>
          (b.hgab3_php ?? b.nep_php ?? 0) - (a.hgab3_php ?? a.nep_php ?? 0)
      );
  }, [result, query, dataset]);

  const totals = useMemo(() => {
    const projects = result?.projects ?? [];
    return {
      nep: sumOf(projects.map(p => p.nep_php)),
      house: sumOf(projects.map(p => p.hgab3_php)),
    };
  }, [result]);

  return (
    <div id="national-funds" className="scroll-mt-24">
      <Heading level={2}>National Funds for Caloocan (FY2027)</Heading>
      <Text className="text-gray-600 mb-6 max-w-3xl">
        Projects located in Caloocan City that national agencies plan to fund in
        2027. This is national government money, separate from the city's own
        budget above. Figures compare two versions of the same budget: the
        President's proposal (National Expenditure Program) and the House of
        Representatives' version (House Bill 10858, third reading). They are
        planned amounts, not money already spent.
      </Text>

      {error && (
        <Banner
          type="error"
          title="Could not load national budget data"
          description={`${error}. You can browse the data directly at ${BUDGET_SITE_URL}.`}
          icon
        />
      )}

      {!result && !error && (
        <Banner type="info" description="Loading national budget data..." />
      )}

      {result && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-2">
            <SummaryCard label="Projects found" value={String(result.total)} />
            <SummaryCard
              label="President's proposal (NEP)"
              value={formatPesoShort(totals.nep)}
            />
            <SummaryCard
              label="House bill (3rd reading)"
              value={formatPesoShort(totals.house)}
            />
          </div>
          <p className="text-xs text-gray-500 mb-6">
            The two totals are versions of one budget: compare them, do not add
            them. Some projects appear in only one version.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-4">
            <label className="relative flex-1">
              <span className="sr-only">Search projects</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setVisible(PAGE_SIZE);
                }}
                placeholder="Search by barangay, road or project name"
                className="w-full rounded-md border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </label>
            <label className="sm:w-64">
              <span className="sr-only">Filter by agency</span>
              <select
                value={dataset}
                onChange={e => {
                  setDataset(e.target.value as DatasetFilter);
                  setVisible(PAGE_SIZE);
                }}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="all">All agencies</option>
                {Object.entries(NATIONAL_DATASETS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="text-sm text-gray-600 mb-3" aria-live="polite">
            Showing {Math.min(visible, filtered.length)} of {filtered.length}{' '}
            projects
          </p>

          <div className="overflow-x-auto rounded-md border border-gray-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50 text-left text-gray-700">
                <tr>
                  <th className="px-4 py-3 font-semibold">Project</th>
                  <th className="px-4 py-3 font-semibold text-right">
                    Proposal (NEP)
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">
                    House bill
                  </th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.slice(0, visible).map(p => (
                  <tr key={`${p.dataset}-${p.id}`} className="align-top">
                    <td className="px-4 py-3">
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
                      <div className="mt-1 text-xs text-gray-500">
                        {NATIONAL_DATASETS[p.dataset]}
                        {p.program ? ` · ${p.program}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {formatPeso(p.nep_php)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {formatPeso(p.hgab3_php)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {p.status_label ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {visible < filtered.length && (
            <button
              type="button"
              onClick={() => setVisible(v => v + PAGE_SIZE)}
              className="mt-4 rounded-md border border-primary-600 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50"
            >
              Show more projects
            </button>
          )}

          <div className="mt-8 space-y-3 text-xs text-gray-500 max-w-3xl">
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
              Projects are matched by searching national budget documents for
              "Caloocan" within NCR, because the source data does not yet tag
              projects by city. A project that names only a barangay or street
              may be missing.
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
        </>
      )}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent>
        <div className="text-sm text-gray-600">{label}</div>
        <div className="mt-1 text-2xl font-bold text-primary-900">{value}</div>
      </CardContent>
    </Card>
  );
}
