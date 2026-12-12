/**
 * Civic Q&A agent — answers a resident's plain-language question by
 * searching this repo's content/ tree and citing the specific page(s) it
 * drew from. Refuses to guess when nothing in the content covers the
 * question, rather than inventing an answer.
 *
 * Usage:
 *   ANTHROPIC_API_KEY=sk-ant-... npm run ask -- "How do I get a business permit?"
 *
 * Reads ANTHROPIC_API_KEY from the environment (or .env.local via dotenv).
 * Does NOT use a VITE_ prefixed var because this script runs outside the
 * browser and the key must never reach the client bundle.
 */

import 'dotenv/config';
import { loadAllDocuments } from './lib/content-loader.mjs';

const MODEL = 'claude-sonnet-5';
const MAX_TURNS = 6;
const MAX_SEARCH_RESULTS = 8;

const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error(
    'Missing ANTHROPIC_API_KEY. Add it to .env.local (not VITE_ prefixed) or set it in your shell.'
  );
  process.exit(1);
}

const question = process.argv.slice(2).join(' ').trim();
if (!question) {
  console.error('Usage: npm run ask -- "your question here"');
  process.exit(1);
}

const documents = loadAllDocuments();
const documentsById = new Map(documents.map(doc => [doc.id, doc]));

function searchContent(query) {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter(term => term.length > 2);

  const scored = documents.map(doc => {
    const haystack =
      `${doc.title} ${doc.description} ${doc.content}`.toLowerCase();
    const score = terms.reduce(
      (sum, term) => sum + (haystack.includes(term) ? 1 : 0),
      0
    );
    return { doc, score };
  });

  return scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_SEARCH_RESULTS)
    .map(({ doc }) => ({
      id: doc.id,
      title: doc.title,
      description: doc.description,
      category: doc.category,
      url: doc.url,
    }));
}

function readPage(id) {
  const doc = documentsById.get(id);
  if (!doc) {
    return { error: `No page with id "${id}". Use search_content first.` };
  }
  return {
    title: doc.title,
    url: doc.url,
    category: doc.category,
    content: doc.content,
  };
}

const tools = [
  {
    name: 'search_content',
    description:
      "Keyword search over BetterCaloocan's government and service pages. Returns matching page ids, titles, and descriptions.",
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search terms, e.g. "business permit renewal"',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'read_page',
    description:
      'Fetch the full text of one content page by id, to quote or ground an answer in it.',
    input_schema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Page id from search_content' },
      },
      required: ['id'],
    },
  },
];

const systemPrompt = `You are the BetterCaloocan civic assistant, answering residents' questions about Caloocan City government services using ONLY the content in this repository (accessed via search_content and read_page).

Rules:
- Ground every factual claim (addresses, phone numbers, fees, requirements, official names) in a page you actually read with read_page. Never invent or infer specifics that aren't in the content.
- Always cite the page(s) you used: title and URL path (e.g. "Business Permits — /services/business/new-permit").
- If no page covers the question, say so plainly and suggest the closest related page if one exists, rather than guessing.
- Be concise. This is a factual lookup tool, not a conversation.`;

async function callClaude(messages) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      tools,
      messages,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${body}`);
  }

  return res.json();
}

async function main() {
  const messages = [{ role: 'user', content: question }];

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const response = await callClaude(messages);
    messages.push({ role: 'assistant', content: response.content });

    if (response.stop_reason !== 'tool_use') {
      const text = response.content
        .filter(block => block.type === 'text')
        .map(block => block.text)
        .join('\n');
      console.log(text);
      return;
    }

    const toolResults = [];
    for (const block of response.content) {
      if (block.type !== 'tool_use') continue;

      let result;
      if (block.name === 'search_content') {
        result = searchContent(block.input.query);
      } else if (block.name === 'read_page') {
        result = readPage(block.input.id);
      } else {
        result = { error: `Unknown tool: ${block.name}` };
      }

      toolResults.push({
        type: 'tool_result',
        tool_use_id: block.id,
        content: JSON.stringify(result),
      });
    }

    messages.push({ role: 'user', content: toolResults });
  }

  console.error(`Gave up after ${MAX_TURNS} turns without a final answer.`);
  process.exit(1);
}

main().catch(err => {
  console.error(err.message);
  process.exit(1);
});
