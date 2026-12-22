import React, { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Markdown, { headingId } from './Markdown.jsx';
import { Status } from './Admin.jsx';
import { describeDocument } from '../services/knowledge.js';
import { UNSORTED } from '../services/sections.js';
import { articleKey } from '../services/router.js';
import { lastMessage, statusLabel, unreadFor } from '../services/demo.js';

function Metric({ label, value, icon }) {
  return <div className="metric"><div><span>{label}</span><strong>{value}</strong></div><span className="tile-icon"><Icon name={icon} /></span></div>;
}

function DocumentBody({ doc, info }) {
  if (!doc.text?.trim()) {
    return <div className="kb-notice"><Icon name="clock" /><div><strong>Not readable yet</strong><p>This file needs to be parsed by the backend before its contents can be shown.</p></div></div>;
  }
  if (info.markdown) return <Markdown>{info.body}</Markdown>;
  return <div className="markdown plain-doc">{info.body}</div>;
}

export function DocumentLibrary({ documents, sections = [], article = null, heading = null, onOpen }) {
  const [search, setSearch] = useState('');
  const [reading, setReading] = useState(!!article);
  const readerRef = useRef(null);

  const outline = useMemo(() => {
    const byId = new Map(documents.map(doc => [doc.id, doc]));
    const placed = new Set();
    const result = [];
    for (const section of sections) {
      const label = section.id === UNSORTED ? 'Other' : section.name;
      const docs = section.docs.filter(id => byId.has(id) && !placed.has(id));
      docs.forEach(id => placed.add(id));
      if (docs.length) result.push({ key: section.id, category: label, entries: docs.map(id => ({ doc: byId.get(id), info: { ...describeDocument(byId.get(id)), category: label } })) });
    }
    const leftover = documents.filter(d => !placed.has(d.id)).map(doc => ({ doc, info: { ...describeDocument(doc), category: 'Other' } }));
    if (leftover.length) {
      const other = result.find(g => g.key === UNSORTED);
      if (other) other.entries.push(...leftover);
      else result.push({ key: UNSORTED, category: 'Other', entries: leftover });
    }
    return result;
  }, [documents, sections]);
  const entries = useMemo(() => outline.flatMap(g => g.entries), [outline]);

  const query = search.trim().toLowerCase();
  const matches = ({ doc, info }) => [info.title, info.category, info.summary, doc.name, doc.text].some(v => (v || '').toLowerCase().includes(query));
  const groups = query
    ? outline.map(g => ({ ...g, entries: g.entries.filter(matches) })).filter(g => g.entries.length)
    : outline;
  const ordered = groups.flatMap(g => g.entries);

  const selected = entries.find(e => articleKey(e.doc.id) === article) ?? ordered[0] ?? entries[0];
  const position = selected ? ordered.findIndex(e => e.doc.id === selected.doc.id) : -1;
  const previous = position > 0 ? ordered[position - 1] : null;
  const next = position >= 0 && position < ordered.length - 1 ? ordered[position + 1] : null;

  useEffect(() => {
    if (!heading) { readerRef.current?.scrollTo({ top: 0 }); return; }
    const frame = requestAnimationFrame(() => document.getElementById(headingId(heading))?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [selected?.doc.id, heading]);
  useEffect(() => { if (article) setReading(true); }, [article]);

  function open(id) { setReading(true); onOpen(articleKey(id)); }
  function jump(slug) { document.getElementById(headingId(slug))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  if (!entries.length) {
    return <section className="admin-page"><div className="empty-state"><Icon name="book" /><p>No documents have been published to the knowledge base yet.</p></div></section>;
  }

  return <section className={'kb' + (reading ? ' reading' : '')}>
    <aside className="kb-index" aria-label="Knowledge base documents">
      <div className="kb-index-head">
        <div className="eyebrow">KNOWLEDGE BASE</div>
        <h2>Documents</h2>
        <p>{entries.length} article{entries.length === 1 ? '' : 's'} your assistant can answer from.</p>
        <label className="search"><Icon name="search" /><input aria-label="Search documents" placeholder="Search articles" value={search} onChange={e => setSearch(e.target.value)} /></label>
      </div>
      <nav className="kb-groups">
        {groups.length ? groups.map(group => <div className="kb-group" key={group.key}>
          <div className="kb-group-label"><span>{group.category}</span><span>{group.entries.length}</span></div>
          {group.entries.map(({ doc, info }) => <button key={doc.id} className={'kb-item' + (doc.id === selected?.doc.id ? ' active' : '')} aria-current={doc.id === selected?.doc.id ? 'page' : undefined} onClick={() => open(doc.id)}>
            <span className="kb-item-icon"><Icon name="file" /></span>
            <span className="kb-item-text"><strong>{info.title}</strong>{info.summary && <small>{info.summary}</small>}</span>
          </button>)}
        </div>) : <p className="kb-empty">No articles match “{search.trim()}”.</p>}
      </nav>
    </aside>

    <div className="kb-reader" ref={readerRef}>
      {selected && <div key={selected.doc.id} className={'kb-layout' + (selected.info.headings.length > 1 ? '' : ' no-toc')}>
        <article className="kb-article">
          <button className="kb-back" onClick={() => setReading(false)}><Icon name="chevron" /> All articles</button>
          <div className="eyebrow">{selected.info.category.toUpperCase()}</div>
          <h1>{selected.info.title}</h1>
          {selected.info.summary && <p className="kb-lead">{selected.info.summary}</p>}
          <div className="kb-meta">
            <span><Icon name="file" /> {selected.doc.name}</span>
            <span><Icon name="clock" /> {selected.info.readMinutes} min read</span>
            {selected.info.updated && <span>Updated {selected.info.updated}</span>}
          </div>
          <div className="kb-body"><DocumentBody doc={selected.doc} info={selected.info} /></div>
          {(previous || next) && <nav className="kb-pager" aria-label="More articles">
            {previous ? <button className="prev" onClick={() => open(previous.doc.id)}><small>Previous</small><strong>{previous.info.title}</strong></button> : <span />}
            {next ? <button className="next" onClick={() => open(next.doc.id)}><small>Next</small><strong>{next.info.title}</strong></button> : <span />}
          </nav>}
        </article>
        {selected.info.headings.length > 1 && <aside className="kb-toc" aria-label="On this page">
          <div className="kb-toc-label">ON THIS PAGE</div>
          {selected.info.headings.map((h, i) => <button key={h.slug + i} className={'depth-' + h.depth} onClick={() => jump(h.text)}>{h.text}</button>)}
        </aside>}
      </div>}
    </div>
  </section>;
}

export function MyTickets({ tickets, onTicket }) {
  const [filter, setFilter] = useState('All');
  const resolved = tickets.filter(t => t.status === 'Resolved').length;
  const visible = tickets.filter(t => filter === 'All' || (filter === 'Resolved') === (t.status === 'Resolved'));
  return <section className="admin-page">
    <div className="admin-head"><div><div className="eyebrow">SUPPORT</div><h1>Support tickets</h1><p>Follow your requests and reply to the support team.</p></div></div>
    <div className="metrics"><Metric label="Your tickets" value={tickets.length} icon="ticket" /><Metric label="Open" value={tickets.length - resolved} icon="clock" /><Metric label="Resolved" value={resolved} icon="check" /></div>
    <div className="panel"><div className="panel-head"><h2>Your requests</h2><select className="filter" aria-label="Filter tickets" value={filter} onChange={e => setFilter(e.target.value)}>{['All', 'Open', 'Resolved'].map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="ticket-list">{visible.length ? visible.map(t => {
        const last = lastMessage(t);
        return <button key={t.id} className="ticket-row" onClick={() => onTicket(t.id)}>
          <Icon name="ticket" />
          <span className="body"><strong>{t.id}</strong><p>{t.question}</p>
            {last && <p className={'reply-preview' + (last.from === 'user' ? ' mine' : '')}><Icon name="chat" /> {last.from === 'support' ? 'Support' : 'You'}: {last.text}</p>}
            <small>{t.date}</small></span>
          {unreadFor(t, 'user') && <span className="new-reply">New reply</span>}
          <Status value={t.status} label={statusLabel(t.status, 'user')} />
          <Icon name="chevron" />
        </button>;
      }) : <p className="empty-state">No tickets here yet. Unanswered questions will appear automatically.</p>}</div>
    </div>
  </section>;
}
