import React, { useCallback, useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import { Status } from './Admin.jsx';
import Markdown from './Markdown.jsx';
import { TicketComposer, TicketThread } from './TicketThread.jsx';
import { isMarkdown, parseMarkdown } from '../services/knowledge.js';
import { statusLabel } from '../services/demo.js';
import useExitTransition from '../hooks/useExitTransition.js';

function Transcript({ conversation }) {
  if (!conversation) return <p className="muted-note">Conversation no longer available.</p>;
  return <ol className="transcript">{conversation.messages.map(m => m.role === 'user'
    ? <li key={m.id} className="transcript-user"><span>User</span><p>{m.text}</p></li>
    : <li key={m.id} className="transcript-assistant"><span>Assistant</span>
        {m.sources?.length
          ? <p>Answered from {m.sources.length} passage{m.sources.length === 1 ? '' : 's'}: {[...new Set(m.sources.map(s => s.name))].join(', ')}</p>
          : <p>{m.text}</p>}
      </li>)}</ol>;
}

export default function Drawer({ modal: current, ticket: currentTicket, conversation: currentConversation, admin, onClose, onConversation, onSendMessage, onTicketStatus, onOpenArticle }) {
  const [modal, closing] = useExitTransition(current, 220);
  const [lastTicket] = useExitTransition(currentTicket, 220);
  const [lastConversation] = useExitTransition(currentConversation, 220);
  const ticket = closing ? lastTicket : currentTicket;
  const conversation = closing ? lastConversation : currentConversation;
  const closeRef = useRef(null);
  const dirtyRef = useRef(false);
  const requestClose = useCallback(() => {
    if (dirtyRef.current && !window.confirm('Discard your unsent message?')) return;
    onClose();
  }, [onClose]);
  useEffect(() => {
    if (!current) return;
    closeRef.current?.focus();
    function keydown(e) { if (e.key === 'Escape') requestClose(); }
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [current, requestClose]);
  if (!modal) return null;
  const { type, data } = modal;
  const title = type === 'ticket' ? ticket?.id : data.name;
  if (type === 'ticket' && !ticket) return null;
  const side = admin ? 'support' : 'user';
  return <div className={'overlay' + (closing ? ' closing' : '')} onClick={e => { if (e.target === e.currentTarget) requestClose(); }}>
    <section className="drawer" role="dialog" aria-modal="true" aria-label={title}>
      <div className="drawer-head"><h2>{title}</h2><button ref={closeRef} className="close" aria-label="Close" onClick={requestClose}><Icon name="x" /></button></div>
      {type === 'document' && <>{data.status !== 'Indexed' && <Status value={data.status} />}<h3>Document content</h3>{data.text && isMarkdown(data.name) ? <Markdown className="drawer-md">{parseMarkdown(data.text).body}</Markdown> : <div className="excerpt">{data.text || 'This file requires a document parsing and indexing backend. No text has been extracted in this demo.'}</div>}<h3>Details</h3><p>{data.size} · {data.date}</p></>}
      {type === 'source' && <><span className="status">Referenced source</span><h3>{data.heading ? 'From: ' + data.heading : 'Retrieved passage ' + data.part}</h3><div className="excerpt">{data.excerpt}</div>
        {onOpenArticle && <button className="ghost drawer-link" onClick={() => onOpenArticle(data)}><Icon name="book" /> Open in knowledge base</button>}</>}
      {type === 'ticket' && <><Status value={ticket.status} label={statusLabel(ticket.status, side)} />
        <p className="ticket-origin">{ticket.conversation
          ? 'Escalated by the assistant: no sufficiently matching passage was found in the available documents.'
          : 'Sent from the Support panel.'}</p>
        {admin && ticket.conversation && <><h3>Assistant conversation</h3><Transcript conversation={conversation} /></>}
        {!admin && ticket.conversation && <button className="ghost" onClick={() => onConversation(ticket.conversation)}><Icon name="chat" /> View conversation</button>}
        <h3>Messages</h3>
        <TicketThread ticket={ticket} side={side} />
        <TicketComposer key={ticket.id} ticket={ticket} side={side} dirtyRef={dirtyRef} onSend={onSendMessage} onStatus={onTicketStatus} />
      </>}
    </section>
  </div>;
}
