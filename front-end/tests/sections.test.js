import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { markdownDocument } from '../src/services/knowledge.js';
import {
  UNSORTED, addSection, buildSections, moveDocument, moveSection, removeSection, renameSection, replaceInSections, syncSections,
} from '../src/services/sections.js';
import { retrievePassages } from '../src/services/demo.js';

const contentDir = new URL('../content/knowledge-base/', import.meta.url).pathname;
const seeds = readdirSync(contentDir).filter(f => f.endsWith('.md'))
  .map(f => markdownDocument(join(contentDir, f), readFileSync(join(contentDir, f), 'utf8')));
const names = sections => sections.map(s => s.name);
const docsOf = (sections, id) => sections.find(s => s.id === id).docs;
const upload = (id, text = 'Plain notes about something.') => ({ id, name: id + '.txt', scope: 'shared', status: 'Indexed', text });

test('seed articles build seven sections in reading order, with Unsorted last', () => {
  const sections = buildSections(seeds);
  assert.deepEqual(names(sections), [
    'Getting started', 'Setup', 'Using Lumen Command', 'Administration', 'Troubleshooting', 'Billing', 'Policies', 'Unsorted',
  ]);
  assert.deepEqual(docsOf(sections, 'sec-getting-started'), ['kb-getting-started', 'kb-camera-models']);
  assert.deepEqual(docsOf(sections, UNSORTED), []);
});

test('sync drops deleted documents, places new ones by category, and keeps admin moves', () => {
  let sections = buildSections(seeds);
  sections = moveDocument(sections, 'kb-troubleshooting', 'sec-setup', 0);
  sections = moveDocument(sections, 'kb-support-policy', null);

  const newSeed = markdownDocument('/kb/new-article.md', '---\ntitle: New\ncategory: Setup\n---\n\nBody text.');
  const newCategory = markdownDocument('/kb/accessories.md', '---\ntitle: Mounts\ncategory: Accessories\n---\n\nBody text.');
  const docs = [...seeds.filter(d => d.id !== 'kb-camera-models'), newSeed, newCategory, upload('notes')];
  const synced = syncSections(sections, docs);

  assert.ok(!synced.some(s => s.docs.includes('kb-camera-models')));
  assert.equal(docsOf(synced, 'sec-setup')[0], 'kb-troubleshooting');
  assert.equal(docsOf(synced, 'sec-setup').at(-1), 'kb-new-article');
  assert.ok(docsOf(synced, UNSORTED).includes('kb-support-policy'));
  assert.ok(docsOf(synced, UNSORTED).includes('notes'));
  assert.deepEqual(synced.at(-2).docs, ['kb-accessories']);
  assert.equal(synced.at(-1).id, UNSORTED);
});

test('sync ignores conversation attachments and duplicate ids', () => {
  const sections = [{ id: 'sec-a', name: 'A', docs: ['x', 'x'] }];
  const synced = syncSections(sections, [upload('x'), { ...upload('private'), scope: 'conversation-1' }]);
  assert.deepEqual(docsOf(synced, 'sec-a'), ['x']);
  assert.ok(!synced.some(s => s.docs.includes('private')));
});

test('documents move within a section, across sections, and to Unsorted', () => {
  let sections = [{ id: 'a', name: 'A', docs: ['1', '2', '3'] }, { id: 'b', name: 'B', docs: ['4'] }, { id: UNSORTED, name: 'Unsorted', docs: [] }];
  sections = moveDocument(sections, '1', 'a', 2);
  assert.deepEqual(docsOf(sections, 'a'), ['2', '3', '1']);
  sections = moveDocument(sections, '3', 'b', 0);
  assert.deepEqual(docsOf(sections, 'a'), ['2', '1']);
  assert.deepEqual(docsOf(sections, 'b'), ['3', '4']);
  sections = moveDocument(sections, '4', null);
  assert.deepEqual(docsOf(sections, UNSORTED), ['4']);
});

test('sections reorder, but Unsorted always stays last', () => {
  let sections = [{ id: 'a', name: 'A', docs: [] }, { id: 'b', name: 'B', docs: [] }, { id: UNSORTED, name: 'Unsorted', docs: [] }];
  sections = moveSection(sections, 'b', 0);
  assert.deepEqual(sections.map(s => s.id), ['b', 'a', UNSORTED]);
  sections = moveSection(sections, 'b', 10);
  assert.deepEqual(sections.map(s => s.id), ['a', 'b', UNSORTED]);
  assert.deepEqual(moveSection(sections, UNSORTED, 0), sections);
});

test('removing a section sends its documents to Unsorted', () => {
  const sections = removeSection([{ id: 'a', name: 'A', docs: ['1', '2'] }, { id: UNSORTED, name: 'Unsorted', docs: ['3'] }], 'a');
  assert.deepEqual(sections, [{ id: UNSORTED, name: 'Unsorted', docs: ['3', '1', '2'] }]);
});

test('section names must be present, unique, and Unsorted is protected', () => {
  const sections = buildSections(seeds);
  assert.ok(addSection(sections, '   ').error);
  assert.ok(addSection(sections, 'billing').error);
  assert.ok(addSection(sections, 'unsorted').error);
  const added = addSection(sections, '  Accessories ');
  assert.equal(added.error, null);
  assert.equal(added.sections.at(-2).name, 'Accessories');
  assert.equal(added.sections.at(-1).id, UNSORTED);

  assert.ok(renameSection(sections, 'sec-billing', 'Setup').error);
  assert.equal(renameSection(sections, 'sec-billing', 'BILLING').error, null);
  assert.ok(renameSection(sections, UNSORTED, 'Misc').error);
});

test('replaceInSections puts the new document exactly where the old one was', () => {
  const sections = buildSections(seeds);
  const setup = sections.find(s => s.name === 'Setup');
  const oldId = setup.docs[1];
  const next = replaceInSections(sections, oldId, 'new-doc');
  const after = next.find(s => s.id === setup.id);
  assert.equal(after.docs[1], 'new-doc');
  assert.equal(after.docs.length, setup.docs.length);
  assert.equal(next.some(s => s.docs.includes(oldId)), false);
  assert.equal(replaceInSections(sections, 'missing', 'new-doc'), sections);
});

test('retrieved passages carry the heading they came from', () => {
  const [source] = retrievePassages('How do I request a refund?', seeds);
  assert.ok(source);
  assert.equal(typeof source.heading, 'string');
  assert.ok(source.heading.length > 0);
});
