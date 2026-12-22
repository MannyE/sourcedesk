import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleKey, parseRoute, routeHash } from '../src/services/router.js';

const base = { article: null, heading: null };

test('parses every route', () => {
  assert.deepEqual(parseRoute('#/kb'), { view: 'library', ...base });
  assert.deepEqual(parseRoute('#/kb/recording-and-storage'), { view: 'library', article: 'recording-and-storage', heading: null });
  assert.deepEqual(parseRoute('#/kb/recording-and-storage/cloud-backup'), { view: 'library', article: 'recording-and-storage', heading: 'cloud-backup' });
  assert.deepEqual(parseRoute('#/assistant'), { view: 'chat', ...base });
  assert.deepEqual(parseRoute('#/tickets'), { view: 'requests', ...base });
  assert.deepEqual(parseRoute('#/admin/documents'), { view: 'documents', ...base });
  assert.deepEqual(parseRoute('#/admin/tickets'), { view: 'tickets', ...base });
});

test('unknown and empty routes fall back to the knowledge base', () => {
  for (const hash of ['', '#', '#/', '#/nope', '#/admin', '#/admin/settings']) {
    assert.deepEqual(parseRoute(hash), { view: 'library', ...base });
  }
});

test('builds hashes that parse back to the same route', () => {
  const routes = [
    { view: 'library', ...base },
    { view: 'library', article: 'adding-cameras', heading: null },
    { view: 'library', article: 'adding-cameras', heading: 'pair-a-camera' },
    { view: 'chat', ...base },
    { view: 'requests', ...base },
    { view: 'documents', ...base },
    { view: 'tickets', ...base },
  ];
  for (const route of routes) assert.deepEqual(parseRoute(routeHash(route)), route);
  assert.equal(routeHash({ view: 'library', article: 'adding-cameras' }), '#/kb/adding-cameras');
  assert.equal(routeHash({ view: 'documents' }), '#/admin/documents');
});

test('article keys drop the kb- prefix of seed ids and keep other ids', () => {
  assert.equal(articleKey('kb-recording-and-storage'), 'recording-and-storage');
  assert.equal(articleKey('3f2a9c1e-uuid'), '3f2a9c1e-uuid');
  assert.equal(parseRoute(routeHash({ view: 'library', article: 'a b/c' })).article, 'a b/c');
});
