import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Building2, ChevronDown, Landmark } from 'lucide-react';
import Section from '../components/ui/Section';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { Heading } from '../components/ui/Heading';
import { Text } from '../components/ui/Text';
import SEO from '../components/SEO';
import CityBudgetDashboard from '../components/budget/CityBudgetDashboard';
import NationalDashboard from '../components/budget/NationalDashboard';
import { CITY_BUDGET } from '../data/cityBudget';
import { formatPesoShort } from '../lib/budgetApi';
import {
  loadMarkdownContent,
  type MarkdownContent,
} from '../lib/markdownLoader';
import { createMarkdownComponents } from '../lib/markdownComponents';
import { getTypographyTheme } from '../lib/typographyThemes';
import { cn } from '../lib/utils';

const markdownComponents = createMarkdownComponents(
  getTypographyTheme('default')
);

const TABS = ['city', 'national'] as const;
type Tab = (typeof TABS)[number];

const TAB_INFO: Record<
  Tab,
  { label: string; figure: string; caption: string; icon: typeof Landmark }
> = {
  city: {
    label: 'City budget',
    figure: formatPesoShort(CITY_BUDGET.total),
    caption: `The city's own spending, FY${CITY_BUDGET.fiscalYear}`,
    icon: Building2,
  },
  national: {
    label: 'National projects in Caloocan',
    figure: 'FY2027',
    caption: 'Public works and health centres funded by national agencies',
    icon: Landmark,
  },
};

export default function Budget() {
  const [tab, setTab] = useQueryState(
    'view',
    parseAsStringLiteral(TABS).withDefault('city')
  );

  return (
    <>
      <SEO
        title="Budget"
        description={`How ${import.meta.env.VITE_GOVERNMENT_NAME} raises and spends public money, plus national government projects planned in Caloocan.`}
        keywords="Caloocan budget, city finances, national budget, DPWH projects, COA audit"
      />
      <Section className="p-3 mb-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: 'Home', href: '/' },
            { label: 'Budget', href: '/budget' },
          ]}
        />
        <Heading>Budget</Heading>
        <Text className="text-gray-600 mb-6 max-w-3xl">
          Two kinds of public money reach Caloocan: the city government's own
          annual budget, and national government funds for projects built in the
          city.
        </Text>

        <div
          role="tablist"
          aria-label="Budget views"
          className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {TABS.map(key => {
            const info = TAB_INFO[key];
            const Icon = info.icon;
            const selected = tab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                id={`tab-${key}`}
                aria-selected={selected}
                aria-controls={`panel-${key}`}
                onClick={() => setTab(key)}
                className={cn(
                  'flex items-start gap-3 rounded-lg border-2 p-4 text-left transition-colors',
                  selected
                    ? 'border-primary-600 bg-white shadow-sm'
                    : 'border-gray-200 bg-white/60 hover:border-primary-300'
                )}
              >
                <Icon
                  className={cn(
                    'mt-0.5 h-5 w-5 shrink-0',
                    selected ? 'text-primary-600' : 'text-gray-400'
                  )}
                />
                <span>
                  <span className="block font-heading font-semibold text-gray-900">
                    {info.label}
                    <span className="ml-2 text-gray-500">{info.figure}</span>
                  </span>
                  <span className="block text-sm text-gray-600">
                    {info.caption}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'city' ? (
            <>
              <CityBudgetDashboard />
              <CityBudgetWriteUp />
            </>
          ) : (
            <NationalDashboard />
          )}
        </div>
      </Section>
    </>
  );
}

/** The long-form write-up (revenue sources, COA audit), folded by default. */
function CityBudgetWriteUp() {
  const [content, setContent] = useState<MarkdownContent | null>(null);

  useEffect(() => {
    loadMarkdownContent('budget', 'reports-and-statistics', 'government')
      .then(setContent)
      .catch(() => setContent(null));
  }, []);

  if (!content) return null;

  // Drop the file's own "# Title" line; the page already has a heading.
  const body = content.content.replace(/^#\s+.+\n+/m, '');

  return (
    <details className="group mt-4 rounded-lg border border-gray-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5">
        <span>
          <span className="block font-heading font-semibold text-gray-900">
            Where the money comes from, audits and sources
          </span>
          <span className="block text-sm text-gray-600">
            Local revenue, National Tax Allotment, COA audit findings and notes
            on missing records
          </span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180" />
      </summary>
      <div className="markdown-content border-t border-gray-200 p-4 sm:p-6">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={markdownComponents}
        >
          {body}
        </ReactMarkdown>
      </div>
    </details>
  );
}
