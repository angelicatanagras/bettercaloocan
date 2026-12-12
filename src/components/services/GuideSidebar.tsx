import { Link } from 'react-router';
import { ExternalLink, Phone } from 'lucide-react';
import { headingId } from '../../lib/markdownComponents';
import {
  getCategoryIndexSync,
  serviceCategories,
  governmentCategories,
} from '../../data/yamlLoader';
import { EXISTING_GUIDES, FREE_GUIDES } from '../../lib/serviceGuides';
import FreeTag from '../ui/FreeTag';

/** "On this page", other guides in the topic, and hotlines, beside a guide. */
export default function GuideSidebar({
  content,
  categoryType,
  category,
  documentSlug,
}: {
  content: string;
  categoryType?: 'service' | 'government';
  category?: string;
  documentSlug?: string;
}) {
  const sections = [...content.matchAll(/^## +(.+)$/gm)].map(m => {
    const text = m[1].replace(/[*_`]/g, '').trim();
    return { text, id: headingId(text) };
  });

  const isService = categoryType === 'service';
  const topic = (
    isService ? serviceCategories : governmentCategories
  ).categories.find(c => c.slug === category);
  const related =
    isService && category
      ? getCategoryIndexSync(category).pages.filter(
          p =>
            p.slug !== documentSlug &&
            EXISTING_GUIDES.has(`/services/${category}/${p.slug}`)
        )
      : [];

  return (
    <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
      {sections.length > 1 && (
        <nav aria-label="On this page" className="hidden lg:block">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            On this page
          </p>
          <ul className="space-y-1.5 border-l border-gray-200 text-sm">
            {sections.map(s => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="-ml-px block border-l border-transparent pl-3 text-gray-600 hover:border-primary-500 hover:text-primary-700"
                >
                  {s.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {related.length > 0 && topic && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            More in {topic.category}
          </p>
          <ul className="space-y-2 text-sm">
            {related.map(p => (
              <li key={p.slug}>
                <Link
                  to={`/services/${category}/${p.slug}`}
                  className="text-gray-700 hover:text-primary-700 hover:underline"
                >
                  {p.name}
                </Link>
                {FREE_GUIDES.has(`/services/${category}/${p.slug}`) && (
                  <FreeTag className="ml-1.5" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isService && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm">
          <p className="mb-1 flex items-center gap-1.5 font-semibold text-gray-900">
            <Phone className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Need help right now?
          </p>
          <p className="text-gray-600">
            Emergencies: <strong>911</strong>. Government concerns:{' '}
            <strong>8888</strong>.
          </p>
          <a
            href="https://bettergov.ph/philippines/hotlines"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1.5 inline-flex items-center gap-1 font-semibold text-primary-700 hover:underline"
          >
            All hotlines
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </aside>
  );
}
