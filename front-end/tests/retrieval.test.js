import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retrievePassages, availableDocuments } from '../src/services/demo.js';
import { seedDocuments } from '../src/services/seed.js';

test('refund question retrieves a real excerpt and source', () => {
  const result = retrievePassages('What is the refund policy?', seedDocuments);
  assert.equal(result[0].name, 'Billing & Plans.md');
  assert.match(result[0].excerpt, /14 days/);
});

test('question not covered returns no sources', () => {
  assert.deepEqual(retrievePassages('Do you offer custom API integrations?', seedDocuments), []);
});

test('private attachments stay scoped to their conversation', () => {
  const docs = [...seedDocuments, { id: 'private', scope: 'conversation-a' }];
  assert.equal(availableDocuments(docs, 'conversation-b').length, seedDocuments.length);
  assert.equal(availableDocuments(docs, 'conversation-a').length, seedDocuments.length + 1);
});
