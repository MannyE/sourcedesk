// Browser-only demo data and retrieval. Replace these functions with your Worker API.
import { seedDocuments } from './seed.js';

const STORAGE_KEY = 'sourcedesk-react-v1';
export const uid = () => crypto.randomUUID();
export const formatDate = () => new Date().toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
});

export function loadWorkspace() {
  const defaults = { documents: seedDocuments, conversations: [], tickets: [], activeId: null };
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? defaults;
  } catch {
    return defaults;
  }
}

export function saveWorkspace(workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

export function availableDocuments(documents, conversationId) {
  return documents.filter(d => d.scope === 'shared' || d.scope === conversationId);
}

const stopWords = new Set('what how do does is are the a an my your i can could would should you me we it to for in and of from about on please tell have offer any with our by this be'.split(' '));
const words = value => (value.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  .filter(word => !stopWords.has(word))
  .map(word => word.length > 4 ? word.replace(/s$/, '') : word);

export function retrievePassages(question, documents) {
  const queryWords = [...new Set(words(question))];
  if (!queryWords.length) return [];
  return documents.filter(d => d.status === 'Indexed').flatMap(d =>
    d.text.split(/\n\s*\n/).filter(p => p.trim()).map((passage, index) => {
      const terms = new Set(words(passage));
      const score = queryWords.filter(word => terms.has(word)).length;
      return { doc: d.id, name: d.name, excerpt: passage.trim(), part: index + 1, score };
    })
  ).filter(p => p.score >= Math.min(2, queryWords.length) && p.score / queryWords.length >= 0.65)
    .sort((a, b) => b.score - a.score).slice(0, 2);
}

// In production this should call POST /api/chat and let the server decide when to escalate.
export async function queryDocuments(question, documents) {
  const sources = retrievePassages(question, documents);
  await new Promise(resolve => setTimeout(resolve, 350));
  if (sources.length) {
    return { outcome: 'answered', sources };
  }
  return { outcome: 'unanswered', sources: [] };
}

// Text files are parsed in the browser. Binary formats are represented by metadata only.
export async function prepareDocument(file, scope) {
  if (file.size > 5 * 1024 * 1024) throw new Error(file.name + ' exceeds the 5 MB demo limit.');
  const readable = /\.(txt|md|csv|json|html)$/i.test(file.name);
  let text = readable ? await file.text() : '';
  if (/\.html$/i.test(file.name)) {
    text = new DOMParser().parseFromString(text, 'text/html').body.textContent;
  }
  return {
    id: uid(), name: file.name,
    size: file.size >= 1024 ? (file.size / 1024).toFixed(1) + ' KB' : file.size + ' B',
    scope, status: text.trim() ? 'Indexed' : 'Needs processing', text, date: formatDate()
  };
}
