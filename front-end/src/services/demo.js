// Browser-only demo data and retrieval. Replace these functions with your Worker API.
import { documentPassages, formatSize } from './knowledge.js';
import { buildSections, syncSections } from './sections.js';

const STORAGE_KEY = 'sourcedesk-react-v1';
const LEGACY_SEED_IDS = ['d1', 'd2', 'd3'];
export const uid = () => crypto.randomUUID();
export const formatDate = () => new Date().toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric'
});

// Seed documents are re-read from disk on every load, new ones are added once,
// and ones an admin removed stay removed.
export function loadWorkspace(seeds = []) {
  const seedIds = seeds.map(d => d.id);
  const defaults = { documents: seeds, conversations: [], tickets: [], activeId: null, seenSeeds: seedIds, sections: buildSections(seeds) };
  let stored;
  try { stored = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return defaults; }
  if (!stored) return defaults;
  const seen = new Set(stored.seenSeeds ?? []);
  const current = new Map(seeds.map(d => [d.id, d]));
  const kept = (stored.documents ?? [])
    .filter(d => stored.seenSeeds || !LEGACY_SEED_IDS.includes(d.id))
    .filter(d => !d.seed || current.has(d.id))
    .map(d => d.seed ? current.get(d.id) : d);
  const keptIds = new Set(kept.map(d => d.id));
  const added = seeds.filter(d => !seen.has(d.id) && !keptIds.has(d.id));
  const documents = [...added, ...kept];
  return {
    ...stored, documents, seenSeeds: [...new Set([...seen, ...seedIds])],
    tickets: (stored.tickets ?? []).map(migrateTicket),
    sections: syncSections(stored.sections ?? buildSections(documents), documents),
  };
}

export function saveWorkspace(workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

export function nextTicketId(tickets) {
  const highest = tickets.reduce((max, t) => Math.max(max, Number(String(t.id).replace(/\D/g, '')) || 0), 1000);
  return 'SD-' + (highest + 1);
}

// Ticket statuses: Open (support needs to act), Waiting on user, and Resolved.
// Each ticket keeps a thread of messages from the user and support, plus status events.
export const WAITING = 'Waiting on user';

export function createTicket(tickets, { question, conversation = null }, date = formatDate()) {
  return { id: nextTicketId(tickets), question, conversation, status: 'Open', date, messages: [] };
}

// Older tickets stored a single `reply`; they become a one-message thread.
export function migrateTicket(ticket) {
  if (Array.isArray(ticket.messages)) return ticket;
  const { reply, replySeen, ...rest } = ticket;
  return {
    ...rest,
    messages: reply ? [{ id: 'm-' + ticket.id, from: 'support', text: reply, date: ticket.resolvedDate || ticket.date }] : [],
    seenByUser: replySeen !== false,
  };
}

function withStatus(ticket, status, by, date) {
  if (status === ticket.status) return ticket;
  const next = { ...ticket, status };
  if (status === 'Resolved') next.resolvedDate = date; else delete next.resolvedDate;
  const event = status === 'Resolved' ? 'resolved' : ticket.status === 'Resolved' ? 'reopened' : null;
  if (event) next.messages = [...(next.messages ?? []), { id: uid(), from: 'event', event, by, date }];
  return next;
}

// In production this should call POST /api/tickets/:id/messages.
// A support message sets Waiting on user; a user message reopens the ticket for support.
export function addTicketMessage(tickets, id, { from, text, resolve = false }, date = formatDate()) {
  const body = String(text ?? '').trim();
  if (!body) return tickets;
  return tickets.map(ticket => {
    if (ticket.id !== id) return ticket;
    const thread = { ...ticket, messages: [...(ticket.messages ?? []), { id: uid(), from, text: body, date }] };
    const status = resolve ? 'Resolved' : from === 'support' ? WAITING : 'Open';
    return { ...withStatus(thread, status, from, date), seenByUser: from === 'user', seenBySupport: from === 'support' };
  });
}

// In production this should call PATCH /api/tickets/:id.
export function setTicketStatus(tickets, id, status, by, date = formatDate()) {
  return tickets.map(ticket => {
    if (ticket.id !== id || ticket.status === status) return ticket;
    const unread = by === 'user' ? { seenBySupport: false } : { seenByUser: false };
    return { ...withStatus(ticket, status, by, date), ...unread };
  });
}

export function markTicketSeen(tickets, id, side) {
  const key = side === 'user' ? 'seenByUser' : 'seenBySupport';
  return tickets.map(ticket => ticket.id === id && ticket[key] === false ? { ...ticket, [key]: true } : ticket);
}

export const statusLabel = (status, side) => side === 'user' && status === WAITING ? 'Awaiting your reply' : status;
export const unreadFor = (ticket, side) => (side === 'user' ? ticket.seenByUser : ticket.seenBySupport) === false;
export const lastMessage = ticket => [...(ticket.messages ?? [])].reverse().find(m => m.from !== 'event') ?? null;

const normalizeQuestion = text => String(text).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

// An unresolved ticket the assistant already created for the same question.
export function findOpenTicket(tickets, question) {
  const key = normalizeQuestion(question);
  return key ? tickets.find(t => t.status !== 'Resolved' && t.conversation && normalizeQuestion(t.question) === key) ?? null : null;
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
    documentPassages(d).map((passage, index) => {
      const terms = new Set(words(passage.heading + ' ' + passage.text));
      const score = queryWords.filter(word => terms.has(word)).length;
      return { doc: d.id, name: d.name, heading: passage.heading, excerpt: passage.text, part: index + 1, score };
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
    size: formatSize(file.size),
    scope, status: text.trim() ? 'Indexed' : 'Needs processing', text, date: formatDate()
  };
}
