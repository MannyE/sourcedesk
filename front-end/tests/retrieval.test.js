import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { retrievePassages, availableDocuments, nextTicketId } from '../src/services/demo.js';
import { describeDocument, markdownDocument } from '../src/services/knowledge.js';

const contentDir = new URL('../content/knowledge-base/', import.meta.url).pathname;
const seedDocuments = readdirSync(contentDir).filter(f => f.endsWith('.md'))
  .map(f => markdownDocument(join(contentDir, f), readFileSync(join(contentDir, f), 'utf8')));

test('refund question retrieves a real excerpt and source', () => {
  const result = retrievePassages('What is the refund policy?', seedDocuments);
  assert.equal(result[0].name, 'licensing-and-billing.md');
  assert.match(result[0].excerpt, /14 days/);
});

test('question not covered returns no sources', () => {
  assert.deepEqual(retrievePassages('Do you offer custom API integrations?', seedDocuments), []);
});

test('suggested questions find an answer', () => {
  for (const question of ['How do I add a camera?', 'How long is video stored?', 'What are the support response times?', 'How do I reset my password?', 'Why is my camera offline?']) {
    assert.ok(retrievePassages(question, seedDocuments).length, question);
  }
});

test('markdown frontmatter and title are read but kept out of excerpts', () => {
  const licensing = seedDocuments.find(d => d.name === 'licensing-and-billing.md');
  const info = describeDocument(licensing);
  assert.equal(info.title, 'Licensing and billing');
  assert.equal(info.category, 'Billing');
  assert.deepEqual(info.headings.filter(h => h.depth === 2).map(h => h.text), [
    'How licensing works', 'License tiers', 'License terms and pricing', 'Refund policy',
    'Renew, cancel, or transfer a license', 'When a license expires', 'Frequently asked questions',
  ]);
  const excerpts = retrievePassages('How do I cancel a license?', seedDocuments).map(p => p.excerpt).join('\n');
  assert.ok(excerpts);
  assert.doesNotMatch(excerpts, /^---|category:|\*\*/m);
});

test('every article has frontmatter and enough sections to retrieve from', () => {
  assert.ok(seedDocuments.length >= 16);
  for (const doc of seedDocuments) {
    const info = describeDocument(doc);
    assert.ok(info.title && info.category && info.summary, doc.name);
    assert.ok(info.headings.filter(h => h.depth === 2).length >= 4, doc.name);
  }
});

test('ticket ids continue from the highest existing id', () => {
  assert.equal(nextTicketId([]), 'SD-1001');
  assert.equal(nextTicketId([{ id: 'SD-1001' }, { id: 'SD-1004' }, { id: 'SD-1002' }]), 'SD-1005');
});

test('private attachments stay scoped to their conversation', () => {
  const docs = [...seedDocuments, { id: 'private', scope: 'conversation-a' }];
  assert.equal(availableDocuments(docs, 'conversation-b').length, seedDocuments.length);
  assert.equal(availableDocuments(docs, 'conversation-a').length, seedDocuments.length + 1);
});
