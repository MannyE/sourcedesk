import React, { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { Status } from './Admin.jsx';

export default function Drawer({ modal, ticket, onClose, onConversation, onResolve }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!modal) return;
    closeRef.current?.focus();
    function keydown(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [modal, onClose]);
  if (!modal) return null;
  const { type, data } = modal;
  const title = type === 'ticket' ? ticket?.id : data.name;
  if (type === 'ticket' && !ticket) return null;
  return <div className="overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="drawer" role="dialog" aria-modal="true" aria-label={title}>
      <div className="drawer-head"><h2>{title}</h2><button ref={closeRef} className="close" aria-label="Close" onClick={onClose}><Icon name="x" /></button></div>
      {type === 'document' && <><Status value={data.status} /><h3>Document content</h3><div className="excerpt">{data.text || 'This file requires a document parsing and indexing backend. No text has been extracted in this demo.'}</div><h3>Details</h3><p>{data.size} · {data.date}</p></>}
      {type === 'source' && <><span className="status">Referenced source</span><h3>Retrieved passage {data.part}</h3><div className="excerpt">{data.excerpt}</div></>}
      {type === 'ticket' && <><Status value={ticket.status} /><h3>Question</h3><p>{ticket.question}</p><h3>Reason for escalation</h3><p>No sufficiently matching source passage was found in the available documents.</p><h3>Created</h3><p>{ticket.date}</p>
        <button className="ghost" onClick={() => onConversation(ticket.conversation)}><Icon name="chat" /> View conversation</button>
        <button className="primary" onClick={() => onResolve(ticket.id)}><Icon name="check" /> {ticket.status === 'Open' ? 'Mark as resolved' : 'Reopen ticket'}</button>
      </>}
    </section>
  </div>;
}
