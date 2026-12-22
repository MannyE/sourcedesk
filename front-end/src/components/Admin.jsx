import React, { useState } from 'react';
import Icon from './Icon.jsx';

function Metric({ label, value, icon }) {
  return <div className="metric"><div><span>{label}</span><strong>{value}</strong></div><span className="tile-icon"><Icon name={icon} /></span></div>;
}

export function Status({ value }) {
  return <span className={'status ' + (value === 'Indexed' ? '' : value === 'Resolved' ? 'closed' : 'pending')}>{value}</span>;
}

export function KnowledgeBase({ documents, onUpload, onDrop, onDocument, onDelete }) {
  const [search, setSearch] = useState('');
  const [dragging, setDragging] = useState(false);
  const visible = documents.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  const indexed = documents.filter(d => d.status === 'Indexed').length;
  return <section className="admin-page">
    <div className="admin-head"><div><div className="eyebrow">ADMIN PORTAL</div><h1>Knowledge base</h1><p>Manage the shared documents your assistant can reference.</p></div>
      <button className="primary" onClick={onUpload}><Icon name="upload" /> Upload documents</button>
    </div>
    <div className="metrics"><Metric label="Total documents" value={documents.length} icon="folder" /><Metric label="Indexed documents" value={indexed} icon="check" /><Metric label="Needs processing" value={documents.length - indexed} icon="clock" /></div>
    <button type="button" className={'upload-zone' + (dragging ? ' drag' : '')} onClick={onUpload}
      onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); onDrop([...e.dataTransfer.files]); }}>
      <span className="fileicon"><Icon name="upload" /></span><div><strong>Drop documents here or browse files</strong><small>TXT, Markdown, CSV, JSON • PDF and DOCX require backend indexing</small></div>
    </button>
    <div className="panel"><div className="panel-head"><h2>All documents</h2><label className="search"><Icon name="search" /><input aria-label="Search documents" placeholder="Search documents" value={search} onChange={e => setSearch(e.target.value)} /></label></div>
      <div className="tablewrap"><table><thead><tr><th>Document name</th><th>Status</th><th>Size</th><th>Uploaded</th><th>Actions</th></tr></thead>
        <tbody>{visible.length ? visible.map(d => <tr key={d.id}><td><div className="docname"><span className="fileicon"><Icon name="file" /></span><div>{d.name}<small>{d.name.split('.').pop().toUpperCase()} document</small></div></div></td>
          <td><Status value={d.status} /></td><td>{d.size}</td><td>{d.date}</td><td><button className="table-action" aria-label={'View ' + d.name} onClick={() => onDocument(d)}><Icon name="book" /></button> <button className="table-action" aria-label={'Delete ' + d.name} onClick={() => onDelete(d)}><Icon name="trash" /></button></td></tr>)
          : <tr><td colSpan={5} className="empty-state">No matching documents.</td></tr>}</tbody>
      </table></div>
    </div>
  </section>;
}

export function SupportTickets({ tickets, onTicket }) {
  const [filter, setFilter] = useState('All');
  const open = tickets.filter(t => t.status === 'Open').length;
  const visible = tickets.filter(t => filter === 'All' || t.status === filter);
  return <section className="admin-page">
    <div className="admin-head"><div><div className="eyebrow">ADMIN PORTAL</div><h1>Support tickets</h1><p>Review questions that could not be answered from the knowledge base.</p></div></div>
    <div className="metrics"><Metric label="Total tickets" value={tickets.length} icon="ticket" /><Metric label="Open tickets" value={open} icon="clock" /><Metric label="Resolved tickets" value={tickets.length - open} icon="check" /></div>
    <div className="panel"><div className="panel-head"><h2>Ticket queue</h2><select className="filter" aria-label="Filter tickets" value={filter} onChange={e => setFilter(e.target.value)}>{['All', 'Open', 'Resolved'].map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="tablewrap"><table><thead><tr><th>Ticket</th><th>Question</th><th>Status</th><th>Created</th><th></th></tr></thead><tbody>
        {visible.length ? visible.map(t => <tr key={t.id}><td><strong>{t.id}</strong></td><td className="ticket-question">{t.question}</td><td><Status value={t.status} /></td><td>{t.date}</td><td><button className="table-action" onClick={() => onTicket(t.id)}>View <Icon name="chevron" /></button></td></tr>) :
          <tr><td colSpan={5} className="empty-state"><Icon name="ticket" /><p>No tickets here yet. Unanswered questions will appear automatically.</p></td></tr>}
      </tbody></table></div>
    </div>
  </section>;
}
