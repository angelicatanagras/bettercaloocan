import { useState } from 'react';
import { cn } from '../../lib/utils';

export interface BarItem {
  key: string;
  label: string;
  value: number;
  /** Extra lines for the hover/focus tooltip, e.g. other amounts. */
  details?: string[];
}

interface BarListProps {
  title: string;
  subtitle?: string;
  items: BarItem[];
  format: (value: number) => string;
  /** Rows shown before "Show all". */
  limit?: number;
  /** Clicking a bar filters by it; clicking it again clears the filter. */
  selectedKey?: string | null;
  onSelect?: (key: string | null) => void;
  footnote?: string;
  /** Wrap long labels instead of cutting them off. */
  wrapLabels?: boolean;
  className?: string;
}

/**
 * Ranked horizontal bars, one series. Every value is printed at the bar tip,
 * so the tooltip only adds detail and never hides a number.
 */
export default function BarList({
  title,
  subtitle,
  items,
  format,
  limit,
  selectedKey,
  onSelect,
  footnote,
  wrapLabels,
  className,
}: BarListProps) {
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const sorted = [...items].sort((a, b) => b.value - a.value);
  const visible = limit && !showAll ? sorted.slice(0, limit) : sorted;
  const max = Math.max(...sorted.map(i => i.value), 0);
  const interactive = Boolean(onSelect);

  return (
    <figure
      className={cn(
        'rounded-lg border border-gray-200 bg-white p-4 sm:p-5',
        className
      )}
    >
      <figcaption className="mb-4">
        <div className="font-heading text-base font-semibold text-gray-900">
          {title}
        </div>
        {subtitle && (
          <div className="mt-0.5 text-sm text-gray-600">{subtitle}</div>
        )}
      </figcaption>

      {sorted.length === 0 ? (
        <p className="text-sm text-gray-500">No projects match the filters.</p>
      ) : (
        <ul className="space-y-1">
          {visible.map(item => {
            const selected = selectedKey === item.key;
            const dimmed = Boolean(selectedKey) && !selected;
            const share = max > 0 ? item.value / max : 0;
            const Row = interactive ? 'button' : 'div';
            return (
              <li key={item.key} className="relative">
                <Row
                  {...(interactive && {
                    type: 'button' as const,
                    'aria-pressed': selected,
                    onClick: () => onSelect?.(selected ? null : item.key),
                  })}
                  aria-label={`${item.label}: ${format(item.value)}${
                    item.details ? `. ${item.details.join('. ')}` : ''
                  }`}
                  onPointerEnter={() => setActive(item.key)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(item.key)}
                  onBlur={() => setActive(null)}
                  className={cn(
                    'grid w-full grid-cols-[minmax(0,9rem)_1fr] items-center gap-3 rounded-md px-1.5 py-1.5 text-left sm:grid-cols-[minmax(0,12rem)_1fr] lg:grid-cols-[minmax(0,15rem)_1fr]',
                    interactive &&
                      'cursor-pointer hover:bg-primary-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-500',
                    selected && 'bg-primary-50'
                  )}
                >
                  <span
                    className={cn(
                      'text-sm',
                      wrapLabels ? 'leading-snug' : 'leading-snug sm:truncate',
                      selected
                        ? 'font-semibold text-gray-900'
                        : 'text-gray-700',
                      dimmed && 'text-gray-400'
                    )}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                  <span className="flex items-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'h-3.5 rounded-r-[4px] bg-[#9e3a4c] transition-opacity',
                        dimmed && 'opacity-30',
                        active === item.key && !dimmed && 'opacity-85'
                      )}
                      style={{
                        width: `calc((100% - 5.5rem) * ${share})`,
                        minWidth: item.value > 0 ? 2 : 0,
                      }}
                    />
                    <span
                      className={cn(
                        'ml-2 whitespace-nowrap text-sm font-medium tabular-nums',
                        dimmed ? 'text-gray-400' : 'text-gray-900'
                      )}
                    >
                      {format(item.value)}
                    </span>
                  </span>
                </Row>
                {active === item.key && item.details && (
                  <div
                    role="presentation"
                    className="pointer-events-none absolute right-2 bottom-full z-20 mb-1 rounded-md bg-gray-900 px-3 py-2 text-xs text-white shadow-lg"
                  >
                    <div className="font-semibold">{format(item.value)}</div>
                    <div className="text-white/70">{item.label}</div>
                    {item.details.map(d => (
                      <div key={d} className="mt-0.5">
                        {d}
                      </div>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {limit && sorted.length > limit && (
        <button
          type="button"
          onClick={() => setShowAll(s => !s)}
          className="mt-3 text-sm font-medium text-primary-700 hover:underline"
        >
          {showAll ? 'Show fewer' : `Show all ${sorted.length}`}
        </button>
      )}
      {footnote && <p className="mt-3 text-xs text-gray-500">{footnote}</p>}
    </figure>
  );
}
