import { markdownDocument } from './knowledge.js';

// Placeholder knowledge base. Each Markdown file in content/knowledge-base becomes a shared document.
const files = import.meta.glob('../../content/knowledge-base/*.md', { query: '?raw', import: 'default', eager: true });

export const seedDocuments = Object.entries(files).map(([path, text]) => markdownDocument(path, text));
