import Section from '../ui/Section';
import * as LucideIcons from 'lucide-react';
import { Heading } from '../ui/Heading';
import { Text } from '../ui/Text';
import { useTranslation } from '../../hooks/useTranslation';
import { Link } from 'react-router';

import { serviceCategories } from '../../data/yamlLoader';

interface Subcategory {
  name: string;
  slug: string;
}

interface Category {
  category: string;
  slug: string;
  subcategories: Subcategory[];
  description: string;
  icon: string;
}

export default function ServicesSection({
  title,
  description,
}: {
  title?: string;
  description?: string;
}) {
  const { t } = useTranslation();

  const getIcon = (category: string) => {
    const IconComponent = LucideIcons[
      category as keyof typeof LucideIcons
    ] as React.ComponentType<{ className?: string }>;
    return IconComponent ? <IconComponent className="h-5 w-5" /> : null;
  };

  const displayedCategories = serviceCategories.categories as Category[];

  return (
    <Section tint="primary">
      <p className="font-heading text-xs font-semibold uppercase tracking-widest text-primary-500 mb-2">
        02 &mdash; Services
      </p>
      <Heading level={2}>{title || t('services.title')}</Heading>
      <Text className="text-gray-600 mb-6">
        {description || t('services.description')}
      </Text>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayedCategories.map(category => (
          <Link
            key={category.slug}
            to={`/services/${category.slug}`}
            className="block rounded-xl bg-white p-5 border border-primary-100 transition-shadow duration-200 hover:shadow-md"
          >
            <div className="bg-primary-100 text-primary-600 h-10 w-10 flex items-center justify-center rounded-lg shrink-0 mb-3">
              {getIcon(category.icon)}
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-1.5">
              {category.category}
            </h3>
            <Text className="text-sm text-gray-500 mb-0">
              {category.description}
            </Text>
          </Link>
        ))}
      </div>
    </Section>
  );
}
