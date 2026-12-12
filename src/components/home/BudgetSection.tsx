import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, Building2, Landmark, MapPin } from 'lucide-react';
import Section from '../ui/Section';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import BarList from '../budget/BarList';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { CITY_BUDGET } from '../../data/cityBudget';
import {
  formatPesoShort,
  getCaloocanNationalProjects,
  type NationalProjectsResult,
} from '../../lib/budgetApi';
import { analyzeProjects, groupBy } from '../../lib/budgetAnalysis';

const TOP_OFFICES = 3;
const CARD = 'flex flex-col rounded-xl border border-gray-200 bg-white p-5';
const MINI_CHART = 'border-0 bg-transparent p-0 sm:p-0 mt-4';

const barangaySort = (a: string, b: string) =>
  parseInt(a) - parseInt(b) || a.localeCompare(b);

export default function BudgetSection() {
  const navigate = useNavigate();
  const [national, setNational] = useState<NationalProjectsResult | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getCaloocanNationalProjects()
      .then(data => active && setNational(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const projects = useMemo(
    () => (national ? analyzeProjects(national.projects) : []),
    [national]
  );
  const houseTotal = projects.reduce((s, p) => s + (p.hgab3_php ?? 0), 0);
  const nepTotal = projects.reduce((s, p) => s + (p.nep_php ?? 0), 0);
  const barangays = useMemo(
    () => [...new Set(projects.flatMap(p => p.barangays))].sort(barangaySort),
    [projects]
  );

  const topOffices = [...CITY_BUDGET.offices]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, TOP_OFFICES);

  return (
    <Section tint="gray">
      <p className="mb-2 font-heading text-xs font-semibold uppercase tracking-widest text-primary-500">
        01 &mdash; Budget
      </p>
      <Heading level={2}>Where your money goes</Heading>
      <Text className="mb-6 max-w-2xl text-gray-600">
        Two kinds of public money reach Caloocan: the city government's own
        budget, and national funds for projects built in the city. Figures come
        from public records.
      </Text>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* City budget */}
        <div className={CARD}>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Building2 className="h-4 w-4 text-primary-600" />
            City budget · FY{CITY_BUDGET.fiscalYear}
          </div>
          <div className="mt-2 font-heading text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            {formatPesoShort(CITY_BUDGET.total)}
          </div>
          <div className="mt-1 text-sm text-gray-500">
            Approved by the City Council, {CITY_BUDGET.approved}
          </div>
          <BarList
            className={MINI_CHART}
            title="Largest reported allocations"
            items={topOffices.map(o => ({
              key: o.name,
              label: o.name,
              value: o.amount,
            }))}
            format={formatPesoShort}
            wrapLabels
            footnote={`The other ${formatPesoShort(
              CITY_BUDGET.total -
                CITY_BUDGET.offices.reduce((sum, o) => sum + o.amount, 0)
            )} is spread across offices not itemized in public reports.`}
          />
          <Link
            to="/budget"
            className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary-700 hover:underline"
          >
            See the full city budget
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* National projects */}
        <div className={CARD}>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
            <Landmark className="h-4 w-4 text-primary-600" />
            National projects in Caloocan · FY2027
          </div>
          {failed ? (
            <p className="mt-3 text-sm text-gray-600">
              Live project data could not be loaded right now. Open the budget
              dashboard to try again.
            </p>
          ) : !national ? (
            <p className="mt-3 text-sm text-gray-500">Loading projects…</p>
          ) : (
            <>
              <div className="mt-2 font-heading text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                {projects.length} projects
              </div>
              <div className="mt-1 text-sm text-gray-500">
                {formatPesoShort(houseTotal)} in the House bill ·{' '}
                {formatPesoShort(nepTotal)} in the President's proposal
              </div>
              <BarList
                className={MINI_CHART}
                title="House bill amount by type of work"
                items={groupBy(projects, p => [p.type])
                  .map(g => ({ key: g.key, label: g.key, value: g.house }))
                  .filter(i => i.value > 0)
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 3)}
                format={formatPesoShort}
                wrapLabels
              />
              <div className="mt-4">
                <span
                  id="barangay-picker-label"
                  className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-700"
                >
                  <MapPin className="h-4 w-4 text-primary-600" />
                  Find projects in your barangay
                </span>
                <Select
                  onValueChange={b =>
                    navigate(
                      `/budget?view=national&barangay=${encodeURIComponent(b)}`
                    )
                  }
                >
                  <SelectTrigger aria-labelledby="barangay-picker-label">
                    <SelectValue
                      placeholder={`Choose a barangay (${barangays.length} with projects)`}
                    />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {barangays.map(b => (
                      <SelectItem key={b} value={b}>
                        Barangay {b}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}
          <Link
            to="/budget?view=national"
            className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary-700 hover:underline"
          >
            Open the budget dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <p className="mt-4 text-xs text-gray-500">
        Independent and unofficial. National figures are planned amounts from
        the FY2027 budget documents, not money spent. Data: People's Budget
        Coalition × BetterGov.PH.{' '}
        <a
          href="https://budget.bettergov.ph/hgab/2027/methodology#disclaimer"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gray-700"
        >
          Read the full notice
        </a>
      </p>
    </Section>
  );
}
