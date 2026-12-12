import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Bus, Compass, MapPin, Search } from 'lucide-react';
import Section from '../ui/Section';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import {
  BARANGAYS,
  BARANGAY_NOTES,
  type Barangay,
  type CaloocanZone,
} from '../../data/barangays';
import { BASEMAP_VIEWBOX, NEIGHBOUR_PATHS } from '../../data/caloocanBasemap';
import {
  NORTH_CALOOCAN_PATH,
  SOUTH_CALOOCAN_PATH,
} from '../../data/caloocanMap';
import { cn } from '../../lib/utils';

const STORAGE_KEY = 'bettercaloocan.area';

const HOSPITAL: Record<CaloocanZone, string> = {
  South: 'Caloocan City Medical Center',
  North: 'Caloocan City North Medical Center (Camarin)',
};

interface CommuterHub {
  name: string;
  /** Where it is, if outside Caloocan. */
  city?: string;
  note: string;
  /** Rail lines or bus systems that stop there. */
  lines?: string[];
}

// Places commuters from each side usually pass through or transfer at.
// Kept to landmarks and stations, not route names, since routes change.
const COMMUTE: Record<CaloocanZone, { hubs: CommuterHub[]; roads: string[] }> =
  {
    South: {
      hubs: [
        {
          name: 'Monumento',
          note: 'Main transfer point at the Bonifacio Monument roundabout',
          lines: ['LRT-1', 'EDSA Carousel'],
        },
        {
          name: '5th Avenue',
          note: 'LRT-1 station on Rizal Avenue Extension',
          lines: ['LRT-1'],
        },
        {
          name: 'Balintawak',
          city: 'Quezon City',
          note: 'Next to the EDSA–NLEX interchange',
          lines: ['LRT-1'],
        },
        {
          name: 'North EDSA',
          city: 'Quezon City',
          note: 'SM North EDSA and North Avenue station',
          lines: ['MRT-3'],
        },
      ],
      roads: ['EDSA', 'Rizal Avenue Extension', 'Samson Road'],
    },
    North: {
      hubs: [
        {
          name: 'SM City Fairview',
          city: 'Quezon City',
          note: 'Jeepney, bus and UV Express terminals',
        },
        {
          name: 'Litex',
          city: 'Quezon City',
          note: 'Market and jeepney stop along Commonwealth Avenue',
        },
        {
          name: 'Novaliches Bayan',
          city: 'Quezon City',
          note: 'Jeepneys along Quirino Highway',
        },
        {
          name: 'Tungko',
          city: 'San Jose del Monte',
          note: 'Junction toward Bulacan',
        },
      ],
      roads: ['Quirino Highway', 'Zabarte Road', 'Camarin Road'],
    },
  };

const POPULATION_2024: Record<CaloocanZone, number> = {
  South: BARANGAY_NOTES.southPopulation2024,
  North: BARANGAY_NOTES.northPopulation2024,
};

const DISTRICT_LABEL: Record<Barangay['district'], string> = {
  1: '1st District',
  2: '2nd District',
  3: '3rd District',
};

interface Area {
  zone: CaloocanZone;
  /** Set when the visitor looked up their barangay number. */
  barangay?: string;
}

/** "1–164" style ranges from the barangay numbers of one zone. */
function zoneRanges(zone: CaloocanZone): string {
  const numbers = [
    ...new Set(
      BARANGAYS.filter(b => b.zone === zone).map(b =>
        parseInt(b.number.split('-')[0], 10)
      )
    ),
  ].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = numbers[0];
  for (let i = 1; i <= numbers.length; i++) {
    if (numbers[i] !== numbers[i - 1] + 1) {
      const end = numbers[i - 1];
      ranges.push(start === end ? `${start}` : `${start}–${end}`);
      start = numbers[i];
    }
  }
  return ranges.join(', ');
}

function zoneDistricts(zone: CaloocanZone): Barangay['district'][] {
  return [
    ...new Set(BARANGAYS.filter(b => b.zone === zone).map(b => b.district)),
  ].sort();
}

const ZONE_FACTS = (['South', 'North'] as const).map(zone => ({
  zone,
  ranges: zoneRanges(zone),
  count: BARANGAYS.filter(b => b.zone === zone).length,
  districts: zoneDistricts(zone),
}));

/** Accepts "171", "Brgy 171", "176 c", "176-C". */
function normalizeBarangay(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/^(BARANGAY|BRGY\.?)\s*/, '')
    .replace(/\s*-?\s*([A-F])$/, '-$1')
    .replace(/\s+/g, '');
}

function loadArea(): Area | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Area;
    return parsed.zone === 'North' || parsed.zone === 'South' ? parsed : null;
  } catch {
    return null;
  }
}

export default function ZoneSelectorSection() {
  const [area, setArea] = useState<Area | null>(loadArea);
  const [query, setQuery] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const inputId = useId();
  const resultRef = useRef<HTMLDivElement>(null);

  // On small screens the result sits below the map; bring it into view.
  const revealResult = () =>
    requestAnimationFrame(() => {
      if (window.matchMedia('(max-width: 767px)').matches) {
        resultRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    });

  useEffect(() => {
    try {
      if (area) localStorage.setItem(STORAGE_KEY, JSON.stringify(area));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private mode); the picker still works.
    }
  }, [area]);

  const chooseZone = (zone: CaloocanZone) => {
    setArea({ zone });
    setLookupError(null);
    revealResult();
  };

  const lookUp = (e: React.FormEvent) => {
    e.preventDefault();
    const number = normalizeBarangay(query);
    if (!number) return;
    const match = BARANGAYS.find(b => b.number === number);
    if (match) {
      setArea({ zone: match.zone, barangay: match.number });
      setLookupError(null);
    } else if (number === '176') {
      setLookupError(
        `Barangay 176 was split into ${BARANGAY_NOTES.splitBarangay.into.join(
          ', '
        )} on ${BARANGAY_NOTES.splitBarangay.date}. Try your new number, e.g. 176-A.`
      );
    } else {
      setLookupError(
        `We couldn't find Barangay ${number}. Caloocan's barangays are numbered 1 to 188.`
      );
    }
  };

  const barangay = area?.barangay
    ? BARANGAYS.find(b => b.number === area.barangay)
    : undefined;
  const facts = area ? ZONE_FACTS.find(f => f.zone === area.zone)! : null;

  return (
    <Section tint="white" divider>
      <div className="mb-1 flex items-center gap-2">
        <Compass className="h-5 w-5 text-primary-500" />
        <Text
          size="sm"
          transform="uppercase"
          className="mb-0 tracking-wide text-gray-500"
        >
          03 &mdash; Find your side of the city
        </Text>
      </div>
      <Heading level={2}>Which Caloocan Are You In?</Heading>
      <Text className="mb-6 max-w-2xl text-gray-600">
        Caloocan is split into two areas that don&rsquo;t share a border &mdash;
        part of Quezon City sits in between. Tap your side of the map or type
        your barangay number.
      </Text>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Step 1a: the map */}
        <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
          <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-[#f8fafc]">
            <div
              aria-hidden="true"
              className="absolute right-3 top-3 z-10 flex flex-col items-center text-slate-400"
            >
              <svg viewBox="0 0 12 16" className="h-5 w-4">
                <path d="M6 0 L11 16 L6 12 L1 16 Z" fill="currentColor" />
              </svg>
              <span className="text-[10px] font-semibold leading-none">N</span>
            </div>
            <svg
              viewBox={BASEMAP_VIEWBOX}
              className="relative block w-full"
              role="group"
              aria-label="Map of Caloocan. Choose North or South."
            >
              <defs>
                <radialGradient id="zone-glow" cx="0.62" cy="0.55" r="0.5">
                  <stop offset="0" stopColor="#e0a526" stopOpacity="0.12" />
                  <stop offset="1" stopColor="#e0a526" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g aria-hidden="true" className="pointer-events-none">
                {NEIGHBOUR_PATHS.map(n => (
                  <path
                    key={n.name}
                    d={n.d}
                    strokeLinejoin="round"
                    className="fill-[#f8fafc] stroke-slate-300 stroke-[0.35]"
                  />
                ))}
                <rect
                  x="-30"
                  y="-10"
                  width="160"
                  height="120"
                  fill="url(#zone-glow)"
                />
              </g>
              <ZoneShape
                zone="South"
                d={SOUTH_CALOOCAN_PATH}
                selected={area?.zone === 'South'}
                onSelect={chooseZone}
              />
              <ZoneShape
                zone="North"
                d={NORTH_CALOOCAN_PATH}
                selected={area?.zone === 'North'}
                onSelect={chooseZone}
              />
              <g aria-hidden="true" className="pointer-events-none select-none">
                <text
                  x="56"
                  y="24"
                  textAnchor="middle"
                  className="fill-white text-[5px] font-semibold"
                >
                  North
                </text>
                <text
                  x="15"
                  y="88"
                  textAnchor="middle"
                  className="fill-white text-[4px] font-semibold"
                >
                  South
                </text>
                <text
                  x="68"
                  y="70"
                  textAnchor="middle"
                  className="fill-gray-500 text-[4.5px] font-semibold"
                >
                  Quezon City
                </text>
                <text
                  x="68"
                  y="76"
                  textAnchor="middle"
                  className="fill-gray-500 text-[3px]"
                >
                  via Commonwealth Ave /
                </text>
                <text
                  x="68"
                  y="80"
                  textAnchor="middle"
                  className="fill-gray-500 text-[3px]"
                >
                  Quirino Hwy
                </text>
              </g>
            </svg>
          </div>
          <p className="mt-1.5 text-right text-[10px] text-gray-400">
            Map data &copy;{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-gray-600"
            >
              OpenStreetMap contributors
            </a>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {ZONE_FACTS.map(f => (
              <button
                key={f.zone}
                type="button"
                aria-pressed={area?.zone === f.zone}
                onClick={() => chooseZone(f.zone)}
                className={cn(
                  'rounded-md border px-3 py-2 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
                  area?.zone === f.zone
                    ? 'border-primary-600 bg-primary-50 text-primary-800'
                    : 'border-gray-200 text-gray-700 hover:border-primary-300'
                )}
              >
                <span className="block font-semibold">{f.zone} Caloocan</span>
                <span className="block text-xs text-gray-500">
                  Barangays {f.ranges}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Step 1b: barangay lookup */}
          <form
            onSubmit={lookUp}
            className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
          >
            <label
              htmlFor={inputId}
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Or type your barangay number
            </label>
            <div className="flex gap-2">
              <input
                id={inputId}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="e.g. 171 or 176-C"
                inputMode="text"
                autoComplete="off"
                aria-describedby={lookupError ? `${inputId}-error` : undefined}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-700"
              >
                <Search className="h-4 w-4" />
                Find
              </button>
            </div>
            {lookupError && (
              <p
                id={`${inputId}-error`}
                role="alert"
                className="mt-2 text-sm text-primary-700"
              >
                {lookupError}
              </p>
            )}
          </form>

          {/* Step 2: the result */}
          <div
            ref={resultRef}
            aria-live="polite"
            className="flex-1 rounded-xl border border-gray-200 bg-white p-4 sm:p-5"
          >
            {!area || !facts ? (
              <div className="flex h-full flex-col items-center justify-center py-6 text-center text-sm text-gray-500">
                <MapPin className="mb-2 h-6 w-6 text-gray-300" />
                Choose your side of the city to see its district, barangays and
                city hospital.
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Your side of Caloocan
                    </div>
                    <div className="font-heading text-xl font-bold text-gray-900">
                      {area.zone} Caloocan
                      {barangay && (
                        <span className="text-primary-700">
                          {' '}
                          · Barangay {barangay.number}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setArea(null);
                      setQuery('');
                      setLookupError(null);
                    }}
                    className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-primary-700 hover:bg-primary-50"
                  >
                    Change
                  </button>
                </div>

                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-gray-500">District</dt>
                  <dd className="text-gray-900">
                    {barangay
                      ? DISTRICT_LABEL[barangay.district]
                      : facts.districts
                          .map(d => DISTRICT_LABEL[d])
                          .join(' and ')}
                  </dd>
                  <dt className="text-gray-500">Barangays</dt>
                  <dd className="text-gray-900">
                    {facts.ranges} ({facts.count} barangays)
                  </dd>
                  <dt className="text-gray-500">Population</dt>
                  <dd className="text-gray-900">
                    {POPULATION_2024[area.zone].toLocaleString()} (2024 census)
                  </dd>
                  <dt className="text-gray-500">City hospital</dt>
                  <dd className="text-gray-900">{HOSPITAL[area.zone]}</dd>
                </dl>

                <div className="mt-4 border-t border-gray-100 pt-3">
                  <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                    <Bus
                      className="h-4 w-4 text-primary-600"
                      aria-hidden="true"
                    />
                    Getting around
                  </h4>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {COMMUTE[area.zone].hubs.map(h => (
                      <li
                        key={h.name}
                        className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
                      >
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-gray-900">
                            {h.name}
                          </span>
                          {h.lines?.map(l => (
                            <span
                              key={l}
                              className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-primary-700 ring-1 ring-primary-100"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {h.note}
                          {h.city && (
                            <span className="text-gray-400"> · {h.city}</span>
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-gray-500">
                    Main roads: {COMMUTE[area.zone].roads.join(' · ')}. Routes
                    change, so plan your trip on{' '}
                    <a
                      href="https://sakay.ph"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary-700 hover:underline"
                    >
                      Sakay.ph
                    </a>
                    .
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-gray-100 pt-3">
                  {barangay ? (
                    <ProjectsLink
                      to={`/budget?view=national&barangay=${encodeURIComponent(
                        barangay.number
                      )}`}
                      label={`National projects in Barangay ${barangay.number}`}
                    />
                  ) : (
                    facts.districts.map(d => (
                      <ProjectsLink
                        key={d}
                        to={`/budget?view=national&district=${encodeURIComponent(
                          DISTRICT_LABEL[d]
                        )}`}
                        label={`National projects in the ${DISTRICT_LABEL[d]}`}
                      />
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

function ZoneShape({
  zone,
  d,
  selected,
  onSelect,
}: {
  zone: CaloocanZone;
  d: string;
  selected: boolean;
  onSelect: (zone: CaloocanZone) => void;
}) {
  return (
    <path
      d={d}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${zone} Caloocan`}
      onClick={() => onSelect(zone)}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(zone);
        }
      }}
      className={cn(
        'cursor-pointer stroke-white stroke-[0.8] outline-none transition-colors drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.15)]',
        selected
          ? 'fill-primary-700'
          : 'fill-primary-300 hover:fill-primary-500 focus-visible:fill-primary-500',
        'focus-visible:stroke-primary-900 focus-visible:stroke-[1.2]'
      )}
    />
  );
}

function ProjectsLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-sm font-semibold text-primary-700 hover:underline"
    >
      {label}
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}
