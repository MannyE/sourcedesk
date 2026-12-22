const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;
const LEADING_TITLE = /^\s*#\s+(.+?)\s*#*\s*(?:\r?\n|$)/;

export const isMarkdown = name => /\.(md|markdown)$/i.test(name || '');

export function formatSize(bytes) {
  return bytes >= 1024 ? (bytes / 1024).toFixed(1) + ' KB' : bytes + ' B';
}

export function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function inlineText(value) {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^*])\*([^*\s][^*]*?)\*/g, '$1$2')
    .replace(/~~(.+?)~~/g, '$1');
}

// Splits optional `key: value` frontmatter from the body and lifts a leading `# Title` out of the body.
export function parseMarkdown(text = '') {
  const meta = {};
  let body = text;
  const match = body.match(FRONTMATTER);
  if (match) {
    for (const line of match[1].split(/\r?\n/)) {
      const pair = line.match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);
      if (pair) meta[pair[1].toLowerCase()] = pair[2].trim().replace(/^(['"])(.*)\1$/, '$2');
    }
    body = body.slice(match[0].length);
  }
  const heading = body.match(LEADING_TITLE);
  if (heading) {
    if (!meta.title) meta.title = inlineText(heading[1]);
    body = body.slice(heading[0].length);
  }
  return { meta, body: body.trim() };
}

function plainLine(line) {
  const trimmed = line.trim();
  if (/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(trimmed)) return '';
  if (trimmed.startsWith('|')) {
    return inlineText(trimmed.replace(/^\||\|$/g, '').split('|').map(cell => cell.trim()).filter(Boolean).join(' · '));
  }
  return inlineText(line
    .replace(/^\s*>\s?/, '')
    .replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, '• ')
    .replace(/^\s*[-*+]\s+/, '• ')
    .trimEnd());
}

export function plainText(markdown) {
  return markdown.split(/\r?\n/).map(plainLine).filter(line => line.trim()).join('\n');
}

// Paragraph-sized passages, each tagged with the heading it sits under.
export function documentPassages(doc) {
  const text = doc.text || '';
  if (!isMarkdown(doc.name)) {
    return text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => ({ heading: '', text: p }));
  }
  const { body } = parseMarkdown(text);
  const passages = [];
  let heading = '';
  let block = [];
  let fenced = false;
  const flush = () => {
    const content = plainText(block.join('\n'));
    if (content) passages.push({ heading, text: content });
    block = [];
  };
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; block.push(line.replace(/^\s*(```|~~~).*/, '')); continue; }
    if (fenced) { block.push(line); continue; }
    const title = line.match(/^\s*#{1,6}\s+(.+?)\s*#*\s*$/);
    if (title) { flush(); heading = inlineText(title[1]); continue; }
    if (!line.trim()) { flush(); continue; }
    block.push(line);
  }
  flush();
  return passages;
}

export function documentHeadings(body) {
  const headings = [];
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const match = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/);
    if (match) {
      const text = inlineText(match[2]);
      headings.push({ depth: match[1].length, text, slug: slugify(text) });
    }
  }
  return headings;
}

export function describeDocument(doc) {
  const markdown = isMarkdown(doc.name);
  const { meta, body } = markdown ? parseMarkdown(doc.text || '') : { meta: {}, body: doc.text || '' };
  const words = (body.match(/\S+/g) || []).length;
  const firstParagraph = markdown ? (documentPassages(doc)[0]?.text || '') : body.split(/\n\s*\n/)[0] || '';
  const fallbackSummary = firstParagraph.replace(/\s+/g, ' ').trim();
  return {
    markdown,
    body,
    title: doc.title || meta.title || doc.name.replace(/\.[^.]+$/, ''),
    category: meta.category || 'Uploaded documents',
    summary: doc.summary || meta.summary || (fallbackSummary.length > 160 ? fallbackSummary.slice(0, 160) + '…' : fallbackSummary),
    updated: meta.updated || doc.date,
    order: Number.isFinite(Number(meta.order)) && meta.order !== '' ? Number(meta.order) : Infinity,
    readMinutes: Math.max(1, Math.round(words / 200)),
    headings: markdown ? documentHeadings(body) : [],
  };
}

// Builds a shared knowledge-base document from a Markdown file on disk.
export function markdownDocument(path, text) {
  const file = path.split(/[\\/]/).pop();
  const { meta } = parseMarkdown(text);
  return {
    id: 'kb-' + slugify(file.replace(/\.[^.]+$/, '')),
    name: file,
    size: formatSize(new TextEncoder().encode(text).length),
    scope: 'shared',
    status: 'Indexed',
    text,
    date: meta.updated || 'Placeholder',
    seed: true,
  };
}
