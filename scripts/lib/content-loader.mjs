/**
 * Loads every service and government content page from content/ into a
 * flat array of documents. Shared by scripts/index-content.mjs (Meilisearch
 * indexing) and scripts/civic-assistant.mjs (the Q&A agent).
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import * as yaml from 'js-yaml';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(__dirname, '..', '..');

function extractTitle(markdown) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : '';
}

function extractDescription(markdown) {
  const match = markdown.match(/^#\s+.+$\n\n(.+?)(?:\n\n|$)/ms);
  if (!match) return '';
  return match[1].replace(/^>\s*/, '').trim();
}

function stripMarkdown(content) {
  return content
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/gs, '$1')
    .replace(/\*(.+?)\*/gs, '$1')
    .replace(/\[(.+?)\]\(.+?\)/g, '$1')
    .replace(/`(.+?)`/g, '$1')
    .replace(/\{[A-Z0-9_]+\}/g, '')
    .replace(/\|.+\|/g, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function loadMarkdownPages(dir, categorySlug, categoryName, type) {
  const documents = [];

  const indexPath = join(ROOT, `content/${dir}/${categorySlug}/index.yaml`);
  let pages = [];
  try {
    const indexYaml = readFileSync(indexPath, 'utf8');
    const indexData = yaml.load(indexYaml);
    pages = indexData.pages ?? [];
  } catch {
    return documents;
  }

  for (const page of pages) {
    const mdPath = join(ROOT, `content/${dir}/${categorySlug}/${page.slug}.md`);
    try {
      const raw = readFileSync(mdPath, 'utf8');
      const title = extractTitle(raw) || page.name;
      const description = extractDescription(raw) || page.description || '';
      documents.push({
        id: `${type}-${categorySlug}-${page.slug}`,
        title,
        description,
        content: stripMarkdown(raw),
        type,
        category: categoryName,
        categorySlug,
        slug: page.slug,
        url: `/${dir === 'services' ? 'services' : 'government'}/${categorySlug}/${page.slug}`,
      });
    } catch {
      // Content file doesn't exist yet — skip
    }
  }

  return documents;
}

export function loadAllDocuments() {
  const documents = [];

  const servicesYaml = readFileSync(
    join(ROOT, 'src/data/services.yaml'),
    'utf8'
  );
  const servicesData = yaml.load(servicesYaml);
  for (const cat of servicesData.categories) {
    documents.push(
      ...loadMarkdownPages('services', cat.slug, cat.category, 'service')
    );
  }

  const govYaml = readFileSync(join(ROOT, 'src/data/government.yaml'), 'utf8');
  const govData = yaml.load(govYaml);
  for (const cat of govData.categories) {
    documents.push(
      ...loadMarkdownPages('government', cat.slug, cat.category, 'government')
    );
    if (cat.subcategories) {
      for (const sub of cat.subcategories) {
        documents.push(
          ...loadMarkdownPages(
            'government',
            `${cat.slug}/${sub.slug}`,
            sub.name,
            'government'
          )
        );
      }
    }
  }

  return documents;
}
