import { CITY_BUDGET } from '../../data/cityBudget';
import { formatPesoShort } from '../../lib/budgetApi';
import BarList from './BarList';
import StatTile from './StatTile';

const percent = (part: number, whole: number) =>
  `${((part / whole) * 100).toFixed(1)}%`;

export default function CityBudgetDashboard() {
  const { total, offices, fiscalYear } = CITY_BUDGET;
  const named = offices.reduce((sum, o) => sum + o.amount, 0);
  const notItemized = total - named;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          hero
          label={`FY${fiscalYear} approved city budget`}
          value={formatPesoShort(total)}
          note={`Passed by the City Council, ${CITY_BUDGET.approved}`}
        />
        <StatTile
          label="Offices named in public reports"
          value={formatPesoShort(named)}
          note={`${percent(named, total)} of the budget, ${offices.length} offices`}
        />
        <StatTile
          label="Not itemized publicly"
          value={formatPesoShort(notItemized)}
          note={`${percent(notItemized, total)} — needs the full Book of Budget`}
        />
      </div>

      <BarList
        title={`Allocation by office, FY${fiscalYear}`}
        subtitle="Offices whose allocation was reported publicly. Hover or tab to a bar for its share of the total."
        items={offices.map(o => ({
          key: o.name,
          label: o.name,
          value: o.amount,
          details: [`${percent(o.amount, total)} of the city budget`],
        }))}
        format={formatPesoShort}
        footnote={`The remaining ${formatPesoShort(notItemized)} is spread across other offices and has not been itemized in public reporting.`}
      />

      <p className="text-xs text-gray-500">
        Sources:{' '}
        {CITY_BUDGET.sources.map((s, i) => (
          <span key={s.url}>
            {i > 0 && ' · '}
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-700"
            >
              {s.label}
            </a>
          </span>
        ))}
      </p>
    </div>
  );
}
