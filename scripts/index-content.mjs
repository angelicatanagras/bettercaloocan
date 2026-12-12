/**
 * Indexes all markdown content into Meilisearch.
 *
 * Usage:
 *   MEILISEARCH_HOST=http://localhost:7700 \
 *   MEILISEARCH_ADMIN_KEY=your-admin-key \
 *   node scripts/index-content.mjs
 *
 * Reads MEILISEARCH_HOST and MEILISEARCH_ADMIN_KEY from the environment
 * (or from .env via dotenv). Does NOT use VITE_ prefixed vars because this
 * script runs outside the browser.
 */

import { Meilisearch } from 'meilisearch';
import 'dotenv/config';
import { loadAllDocuments } from './lib/content-loader.mjs';

const INDEX_NAME = 'content';

const client = new Meilisearch({
  host: process.env.MEILISEARCH_HOST ?? 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_ADMIN_KEY,
});

async function indexContent() {
  const documents = loadAllDocuments();

  if (documents.length === 0) {
    console.warn('No documents found to index. Check content/ directory.');
    return;
  }

  console.log(`Configuring index "${INDEX_NAME}"...`);
  const index = client.index(INDEX_NAME);

  await index.updateSettings({
    searchableAttributes: ['title', 'description', 'content', 'category'],
    filterableAttributes: ['type', 'categorySlug'],
    displayedAttributes: [
      'id',
      'title',
      'description',
      'type',
      'category',
      'categorySlug',
      'slug',
      'url',
    ],
    rankingRules: [
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
    ],
  });

  console.log(`Indexing ${documents.length} documents...`);
  const task = await index.addDocuments(documents, { primaryKey: 'id' });
  console.log(
    `Done! Task ID: ${task.taskUid}. ${documents.length} documents queued for indexing.`
  );
}

indexContent().catch(err => {
  console.error('Indexing failed:', err.message);
  process.exit(1);
});
