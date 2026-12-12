import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Banner } from '@bettergov/kapwa/banner';
import { Card, CardContent, CardHeader } from '@bettergov/kapwa/card';
import Section from '../components/ui/Section';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { Heading } from '../components/ui/Heading';
import { Text } from '../components/ui/Text';
import SEO from '../components/SEO';
import NationalFundsSection from '../components/budget/NationalFundsSection';
import {
  loadMarkdownContent,
  type MarkdownContent,
} from '../lib/markdownLoader';
import { createMarkdownComponents } from '../lib/markdownComponents';
import { getTypographyTheme } from '../lib/typographyThemes';

const markdownComponents = createMarkdownComponents(
  getTypographyTheme('default')
);

const JUMP_LINKS = [
  { href: '#city-budget', label: 'City budget' },
  { href: '#national-funds', label: 'National funds for Caloocan' },
];

export default function Budget() {
  const [cityBudget, setCityBudget] = useState<MarkdownContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadMarkdownContent('budget', 'reports-and-statistics', 'government')
      .then(setCityBudget)
      .catch(err =>
        setError(err instanceof Error ? err.message : 'Failed to load')
      );
  }, []);

  // The page heading replaces the markdown file's own "# Title" line.
  const cityBudgetBody = cityBudget?.content.replace(/^#\s+.+\n+/m, '');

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
        <Text className="text-gray-600 mb-4 max-w-3xl">
          Two kinds of public money reach Caloocan: the city government's own
          annual budget, and national government funds for projects built in the
          city.
        </Text>
        <nav aria-label="On this page" className="mb-8 flex flex-wrap gap-2">
          {JUMP_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full border border-primary-600 px-4 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-50"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div id="city-budget" className="scroll-mt-24">
          <Heading level={2}>City Budget</Heading>
          {error && (
            <Banner
              type="error"
              title="Could not load the city budget"
              description={error}
              icon
            />
          )}
          {!cityBudget && !error && (
            <Banner type="info" description="Loading city budget..." />
          )}
          {cityBudgetBody && (
            <Card className="mb-12 markdown-content">
              <CardHeader>
                <CardContent>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                  >
                    {cityBudgetBody}
                  </ReactMarkdown>
                </CardContent>
              </CardHeader>
            </Card>
          )}
        </div>

        <NationalFundsSection />
      </Section>
    </>
  );
}
