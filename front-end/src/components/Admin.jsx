import React, { useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { describeDocument } from '../services/knowledge.js';
import { lastMessage, unreadFor, WAITING } from '../services/demo.js';
import { addSection, moveDocument, moveSection, removeSection, renameSection, UNSORTED } from '../services/sections.js';

function Metric({ label, value, icon }) {
  return <div className="metric"><div><span>{label}</span><strong>{value}</strong></div><span className="tile-icon"><Icon name={icon} /></span></div>;
}

export function Status({ value, label }) {
  const tone = value === 'Indexed' ? '' : value === 'Resolved' ? 'closed' : value === WAITING ? 'waiting' : 'pending';
  return <span className={'status ' + tone}>{label ?? value}</span>;
}

function SectionName({ section, onSave, onCancel }) {
  const [value, setValue] = useState(section.name);
  const cancelled = useRef(false);
  return <input className="rename-input" aria-label={'Rename ' + section.name} autoFocus value={value}
    onChange={e => setValue(e.target.value)} onBlur={() => { if (!cancelled.current) onSave(value); }}
    onKeyDown={e => {
      if (e.key === 'Enter') { e.preventDefault(); onSave(value); }
      if (e.key === 'Escape') { e.stopPropagation(); cancelled.current = true; onCancel(); }
    }} />;
}

export function KnowledgeBase({ documents, sections, onSections, onUpload, onDrop, onDocument, onDelete }) {
  const [search, setSearch] = useState('');
  const [fileOver, setFileOver] = useState(false);
  const [drag, setDrag] = useState(null);
  const [drop, setDrop] = useState(null);
  const [adding, setAdding] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const entries = useMemo(() => new Map(documents.map(doc => [doc.id, { doc, info: describeDocument(doc) }])), [documents]);
  const indexed = documents.filter(d => d.status === 'Indexed').length;
  const named = sections.filter(s => s.id !== UNSORTED);
  const query = search.trim().toLowerCase();
  const searching = query.length > 0;
  const matches = entry => !searching || entry.info.title.toLowerCase().includes(query) || entry.doc.name.toLowerCase().includes(query);

  function apply(result) {
    if (result.error) { setError(result.error); return false; }
    setError('');
    onSections(result.sections);
    return true;
  }
  function saveRename(id, name) {
    const current = sections.find(s => s.id === id);
    if (current && name.trim() === current.name) { setEditing(null); setError(''); return; }
    if (apply(renameSection(sections, id, name))) setEditing(null);
  }
  function deleteSection(section) {
    const count = section.docs.length;
    const note = count ? ' Its ' + count + ' document' + (count === 1 ? '' : 's') + ' will move to Unsorted.' : '';
    if (window.confirm('Delete the section “' + section.name + '”?' + note)) onSections(removeSection(sections, section.id));
  }
  function moveVia(value, section, docId) {
    const index = section.docs.indexOf(docId);
    if (value === 'up') onSections(moveDocument(sections, docId, section.id, index - 1));
    else if (value === 'down') onSections(moveDocument(sections, docId, section.id, index + 1));
    else if (value.startsWith('to:')) onSections(moveDocument(sections, docId, value.slice(3)));
  }

  const endDrag = () => { setDrag(null); setDrop(null); };
  const sameDrop = next => drop && Object.keys(next).every(k => drop[k] === next[k]);
  function overRow(e, section, docId) {
    if (drag?.type !== 'doc') return;
    e.preventDefault();
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const after = e.clientY > rect.top + rect.height / 2;
    const list = section.docs.filter(id => id !== drag.id);
    const base = docId === drag.id ? section.docs.indexOf(docId) : list.indexOf(docId);
    const next = { type: 'doc', section: section.id, index: base + (after && docId !== drag.id ? 1 : 0), marker: docId, after };
    if (!sameDrop(next)) setDrop(next);
  }
  function overSection(e, section) {
    if (!drag) return;
    e.preventDefault();
    if (drag.type === 'doc') {
      const next = { type: 'doc', section: section.id, index: Infinity, marker: 'end' };
      if (!sameDrop(next)) setDrop(next);
      return;
    }
    const list = named.filter(s => s.id !== drag.id);
    let index = list.length;
    let after = true;
    if (section.id !== UNSORTED) {
      const rect = e.currentTarget.getBoundingClientRect();
      after = e.clientY > rect.top + rect.height / 2;
      index = section.id === drag.id ? named.findIndex(s => s.id === drag.id) : list.findIndex(s => s.id === section.id) + (after ? 1 : 0);
    }
    const next = { type: 'section', index, marker: section.id, after };
    if (!sameDrop(next)) setDrop(next);
  }
  function commitDrop(e) {
    e.preventDefault();
    if (drag && drop?.type === 'doc' && drag.type === 'doc') onSections(moveDocument(sections, drag.id, drop.section, drop.index));
    if (drag && drop?.type === 'section' && drag.type === 'section') onSections(moveSection(sections, drag.id, drop.index));
    endDrag();
  }
  function startDrag(e, type, id) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    setDrag({ type, id });
  }

  const shown = sections.filter(s => {
    if (searching) return s.docs.some(id => entries.has(id) && matches(entries.get(id)));
    return s.id !== UNSORTED || s.docs.length > 0 || drag?.type === 'doc';
  });

  return <section className="admin-page">
    <div className="admin-head"><div><div className="eyebrow">ADMIN PORTAL</div><h1>Knowledge base</h1><p>Organize the shared documents your assistant and readers use.</p></div>
      <button className="primary" onClick={onUpload}><Icon name="upload" /> Upload documents</button>
    </div>
    <div className="metrics four">
      <Metric label="Total documents" value={documents.length} icon="folder" />
      <Metric label="Sections" value={named.length} icon="layers" />
      <Metric label="Indexed" value={indexed} icon="check" />
      <Metric label="Needs processing" value={documents.length - indexed} icon="clock" />
    </div>
    <button type="button" className={'upload-zone' + (fileOver ? ' drag' : '')} onClick={onUpload}
      onDragOver={e => { if (drag) return; e.preventDefault(); setFileOver(true); }} onDragLeave={() => setFileOver(false)}
      onDrop={e => { if (drag) return; e.preventDefault(); setFileOver(false); onDrop([...e.dataTransfer.files]); }}>
      <span className="fileicon"><Icon name="upload" /></span><div><strong>Drop documents here or browse files</strong><small>TXT, Markdown, CSV, JSON • You'll review titles and sections before publishing</small></div>
    </button>

    <div className="panel outline">
      <div className="panel-head">
        <div><h2>Structure</h2><p className="panel-sub">{searching ? 'Dragging is paused while you search.' : 'Drag sections and documents to reorder them. Readers see this order.'}</p></div>
        <div className="outline-tools">
          <label className="search"><Icon name="search" /><input aria-label="Search documents" placeholder="Search documents" value={search} onChange={e => setSearch(e.target.value)} /></label>
          <button className="ghost" onClick={() => { setAdding(''); setError(''); }}><Icon name="plus" /> Add section</button>
        </div>
      </div>
      {adding !== null && <form className="add-section" onSubmit={e => { e.preventDefault(); if (apply(addSection(sections, adding))) setAdding(null); }}>
        <input autoFocus aria-label="New section name" placeholder="Section name" value={adding} onChange={e => setAdding(e.target.value)}
          onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setAdding(null); setError(''); } }} />
        <button type="submit" className="primary">Add</button>
        <button type="button" className="text-button" onClick={() => { setAdding(null); setError(''); }}>Cancel</button>
      </form>}
      {error && <div className="login-error outline-error" role="alert">{error}</div>}

      <div className="outline-list">
        {shown.map(section => {
          const unsorted = section.id === UNSORTED;
          const position = named.findIndex(s => s.id === section.id);
          const rows = section.docs.filter(id => entries.has(id)).map(id => entries.get(id)).filter(matches);
          const sectionDrop = drop?.type === 'section' && drop.marker === section.id && drag?.id !== section.id ? (drop.after ? ' drop-after' : ' drop-before') : '';
          const endDrop = drop?.type === 'doc' && drop.section === section.id && drop.marker === 'end' ? ' drop-end' : '';
          return <section key={section.id} className={'outline-section' + (unsorted ? ' unsorted' : '') + sectionDrop + endDrop + (drag?.id === section.id ? ' dragging' : '')}
            onDragOver={e => overSection(e, section)} onDrop={commitDrop}>
            <header className="outline-head" draggable={!unsorted && !searching && editing !== section.id}
              onDragStart={e => startDrag(e, 'section', section.id)} onDragEnd={endDrag}>
              {!unsorted && <span className="grip" aria-hidden="true"><Icon name="grip" /></span>}
              {editing === section.id
                ? <SectionName section={section} onSave={name => saveRename(section.id, name)} onCancel={() => { setEditing(null); setError(''); }} />
                : <h3>{section.name}</h3>}
              <span className="outline-count">{section.docs.length}</span>
              {!unsorted && <div className="outline-actions">
                <button className="table-action" aria-label={'Move ' + section.name + ' up'} disabled={position === 0} onClick={() => onSections(moveSection(sections, section.id, position - 1))}><Icon name="up" /></button>
                <button className="table-action" aria-label={'Move ' + section.name + ' down'} disabled={position === named.length - 1} onClick={() => onSections(moveSection(sections, section.id, position + 1))}><Icon name="down" /></button>
                <button className="table-action" aria-label={'Rename ' + section.name} onClick={() => { setEditing(section.id); setError(''); }}><Icon name="edit" /></button>
                <button className="table-action" aria-label={'Delete section ' + section.name} onClick={() => deleteSection(section)}><Icon name="trash" /></button>
              </div>}
            </header>
            {unsorted && <p className="outline-note">Readers see these under “Other”. Move them into a section.</p>}
            {rows.length ? <ul className="outline-docs">{rows.map(({ doc, info }) => {
              const index = section.docs.indexOf(doc.id);
              const rowDrop = drop?.type === 'doc' && drop.marker === doc.id && drag?.id !== doc.id ? (drop.after ? ' drop-after' : ' drop-before') : '';
              return <li key={doc.id} className={'outline-doc' + rowDrop + (drag?.id === doc.id ? ' dragging' : '')} draggable={!searching}
                onDragStart={e => { e.stopPropagation(); startDrag(e, 'doc', doc.id); }} onDragEnd={endDrag} onDragOver={e => overRow(e, section, doc.id)}>
                <span className="grip" aria-hidden="true"><Icon name="grip" /></span>
                <span className="fileicon"><Icon name="file" /></span>
                <div className="outline-doc-name"><strong>{info.title}</strong><small>{doc.name}</small></div>
                <Status value={doc.status} />
                <span className="outline-size">{doc.size}</span>
                <div className="outline-actions">
                  <select className="move-select" aria-label={'Move ' + info.title} value="" onChange={e => moveVia(e.target.value, section, doc.id)}>
                    <option value="">Move…</option>
                    <option value="up" disabled={index === 0}>Move up</option>
                    <option value="down" disabled={index === section.docs.length - 1}>Move down</option>
                    <optgroup label="Move to section">
                      {sections.filter(s => s.id !== section.id).map(s => <option key={s.id} value={'to:' + s.id}>{s.name}</option>)}
                    </optgroup>
                  </select>
                  <button className="table-action" aria-label={'View ' + doc.name} onClick={() => onDocument(doc)}><Icon name="book" /></button>
                  <button className="table-action" aria-label={'Delete ' + doc.name} onClick={() => onDelete(doc)}><Icon name="trash" /></button>
                </div>
              </li>;
            })}</ul> : <p className="outline-empty">{unsorted ? 'Drop a document here to take it out of its section.' : 'No documents yet. Drag one here or use Move.'}</p>}
          </section>;
        })}
        {searching && !shown.length && <p className="empty-state">No matching documents.</p>}
      </div>
    </div>
  </section>;
}

const STATUS_ORDER = ['Open', WAITING, 'Resolved'];

export function SupportTickets({ tickets, onTicket }) {
  const [filter, setFilter] = useState('Open');
  const count = status => tickets.filter(t => t.status === status).length;
  const visible = tickets.filter(t => filter === 'All' || t.status === filter)
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status));
  return <section className="admin-page">
    <div className="admin-head"><div><div className="eyebrow">ADMIN PORTAL</div><h1>Support tickets</h1><p>Review questions that could not be answered from the knowledge base, and talk with users.</p></div></div>
    <div className="metrics four"><Metric label="Total tickets" value={tickets.length} icon="ticket" /><Metric label="Open" value={count('Open')} icon="clock" /><Metric label="Waiting on user" value={count(WAITING)} icon="chat" /><Metric label="Resolved" value={count('Resolved')} icon="check" /></div>
    <div className="panel"><div className="panel-head"><h2>Ticket queue</h2><select className="filter" aria-label="Filter tickets" value={filter} onChange={e => setFilter(e.target.value)}>{['All', ...STATUS_ORDER].map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="tablewrap"><table><thead><tr><th>Ticket</th><th>Question</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>
        {visible.length ? visible.map(t => {
          const last = lastMessage(t);
          return <tr key={t.id}><td><strong>{t.id}</strong></td>
            <td className="ticket-question">{t.question}{last && <small className="ticket-last">{last.from === 'support' ? 'You' : 'User'}: {last.text}</small>}</td>
            <td><Status value={t.status} />{unreadFor(t, 'support') && <span className="new-reply">{last?.from === 'user' ? 'New reply' : 'Updated'}</span>}</td>
            <td>{t.date}</td><td><button className="table-action" onClick={() => onTicket(t.id)}>View <Icon name="chevron" /></button></td></tr>;
        }) :
          <tr><td colSpan={5} className="empty-state"><Icon name="ticket" /><p>No tickets here yet. Unanswered questions will appear automatically.</p></td></tr>}
      </tbody></table></div>
    </div>
  </section>;
}
