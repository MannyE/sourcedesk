import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slugify } from '../services/knowledge.js';

function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return textOf(node.props?.children);
}

// Heading ids are prefixed so a heading such as "Content" cannot collide with app element ids.
export const headingId = text => 'md-' + slugify(text);

function heading(Tag) {
  return function Heading({ node, children, ...props }) {
    return <Tag id={headingId(textOf(children))} {...props}>{children}</Tag>;
  };
}

const components = {
  h2: heading('h2'),
  h3: heading('h3'),
  a({ node, href = '', children, ...props }) {
    const external = /^https?:\/\//i.test(href);
    return <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...props}>{children}</a>;
  },
  table({ node, ...props }) {
    return <div className="md-table"><table {...props} /></div>;
  },
};

export default function Markdown({ children, className = '' }) {
  return <div className={('markdown ' + className).trim()}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>
  </div>;
}
