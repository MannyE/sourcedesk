// Knowledge-base structure: an ordered list of sections, each holding an ordered list of document ids.
// The Unsorted group is stored as the last entry so documents an admin moved there stay there.
import { describeDocument, isMarkdown, parseMarkdown, slugify } from './knowledge.js';

export const UNSORTED = 'unsorted';
const unsortedSection = (docs = []) => ({ id: UNSORTED, name: 'Unsorted', docs });

const shared = documents => documents.filter(d => d.scope === 'shared');
const target = id => id ?? UNSORTED;

function declaredCategory(doc) {
  if (!isMarkdown(doc.name)) return '';
  return (parseMarkdown(doc.text || '').meta.category || '').trim();
}

function uniqueId(sections, name) {
  const base = 'sec-' + (slugify(name) || 'section');
  let id = base;
  for (let n = 2; sections.some(s => s.id === id); n++) id = base + '-' + n;
  return id;
}

function withUnsortedLast(sections) {
  const unsorted = sections.find(s => s.id === UNSORTED) ?? unsortedSection();
  return [...sections.filter(s => s.id !== UNSORTED), unsorted];
}

export function findSectionByName(sections, name) {
  const key = name.trim().toLowerCase();
  return sections.find(s => s.name.toLowerCase() === key);
}

export function sectionError(sections, name, exceptId = null) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Enter a section name.';
  if (trimmed.length > 60) return 'Keep section names under 60 characters.';
  const clash = findSectionByName(sections, trimmed);
  if (clash && clash.id !== exceptId) return 'A section called “' + clash.name + '” already exists.';
  return null;
}

// Initial structure from each file's frontmatter category and order.
export function buildSections(documents) {
  const entries = shared(documents)
    .map(doc => ({ doc, info: describeDocument(doc), category: declaredCategory(doc) }))
    .sort((a, b) => a.info.order - b.info.order || a.info.title.localeCompare(b.info.title));
  const sections = [];
  const unsorted = unsortedSection();
  for (const { doc, category } of entries) {
    if (!category) { unsorted.docs.push(doc.id); continue; }
    let section = findSectionByName(sections, category);
    if (!section) {
      section = { id: uniqueId(sections, category), name: category, docs: [] };
      sections.push(section);
    }
    section.docs.push(doc.id);
  }
  return [...sections, unsorted];
}

// Removes documents that no longer exist and places new ones by their declared category.
export function syncSections(sections, documents) {
  const docs = shared(documents);
  const valid = new Set(docs.map(d => d.id));
  const seen = new Set();
  let next = withUnsortedLast((sections || []).map(s => ({
    ...s,
    docs: (s.docs || []).filter(id => valid.has(id) && !seen.has(id) && seen.add(id)),
  })));
  for (const doc of docs) {
    if (seen.has(doc.id)) continue;
    const category = declaredCategory(doc);
    let section = category ? findSectionByName(next, category) : null;
    if (category && !section) {
      section = { id: uniqueId(next, category), name: category, docs: [] };
      next = withUnsortedLast([...next, section]);
    }
    const id = section ? section.id : UNSORTED;
    next = next.map(s => s.id === id ? { ...s, docs: [...s.docs, doc.id] } : s);
    seen.add(doc.id);
  }
  return next;
}

export function addSection(sections, name) {
  const error = sectionError(sections, name);
  if (error) return { sections, error };
  const section = { id: uniqueId(sections, name.trim()), name: name.trim(), docs: [] };
  return { sections: withUnsortedLast([...sections, section]), id: section.id, error: null };
}

export function renameSection(sections, id, name) {
  if (id === UNSORTED) return { sections, error: 'The Unsorted group cannot be renamed.' };
  const error = sectionError(sections, name, id);
  if (error) return { sections, error };
  return { sections: sections.map(s => s.id === id ? { ...s, name: name.trim() } : s), error: null };
}

export function removeSection(sections, id) {
  const section = sections.find(s => s.id === id);
  if (!section || id === UNSORTED) return sections;
  return sections
    .filter(s => s.id !== id)
    .map(s => s.id === UNSORTED ? { ...s, docs: [...s.docs, ...section.docs] } : s);
}

// toIndex counts sections other than Unsorted, which always stays last.
export function moveSection(sections, id, toIndex) {
  if (id === UNSORTED) return sections;
  const ordered = sections.filter(s => s.id !== UNSORTED);
  const from = ordered.findIndex(s => s.id === id);
  if (from < 0) return sections;
  const [section] = ordered.splice(from, 1);
  ordered.splice(Math.max(0, Math.min(toIndex, ordered.length)), 0, section);
  return withUnsortedLast([...ordered, ...sections.filter(s => s.id === UNSORTED)]);
}

// toIndex is the position in the target section's list once the moved document is taken out.
export function moveDocument(sections, docId, toSectionId, toIndex = Infinity) {
  const to = target(toSectionId);
  if (!sections.some(s => s.id === to)) return sections;
  return sections.map(s => {
    const docs = s.docs.filter(id => id !== docId);
    if (s.id !== to) return docs.length === s.docs.length ? s : { ...s, docs };
    docs.splice(Math.max(0, Math.min(toIndex, docs.length)), 0, docId);
    return { ...s, docs };
  });
}

// Puts newId exactly where oldId was. Sections without oldId are left untouched.
export function replaceInSections(sections, oldId, newId) {
  if (!sections.some(s => s.docs.includes(oldId))) return sections;
  return sections.map(s => {
    if (!s.docs.includes(oldId) && !s.docs.includes(newId)) return s;
    return { ...s, docs: s.docs.filter(id => id !== newId).map(id => id === oldId ? newId : id) };
  });
}

export function sectionOf(sections, docId) {
  return sections.find(s => s.docs.includes(docId)) ?? null;
}
