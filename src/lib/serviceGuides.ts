import { serviceCategories, getCategoryIndexSync } from '../data/yamlLoader';

// Paths of service guides that actually exist (a markdown file is present),
// e.g. "/services/health-services/apply-for-x". Used so links never lead
// to an empty page.
const GUIDE_FILES = import.meta.glob('../../content/services/*/*.md');

export const EXISTING_GUIDES = new Set(
  Object.keys(GUIDE_FILES).map(p =>
    p.replace('../../content', '').replace(/\.md$/, '')
  )
);

/** Guides marked `free: true` in their category's index.yaml. */
export const FREE_GUIDES = new Set(
  serviceCategories.categories.flatMap(c =>
    getCategoryIndexSync(c.slug)
      .pages.filter(p => p.free)
      .map(p => `/services/${c.slug}/${p.slug}`)
  )
);
