import React, { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

const who = (from, side) => from === side ? 'You' : from === 'support' ? 'Support' : 'User';
const EVENTS = { resolved: 'marked this resolved', reopened: 'reopened this ticket' };

// side is 'user' or 'support': whoever is reading the thread.
export function TicketThread({ ticket, side }) {
  return <ol className="thread" aria-label="Messages">
    <li className={'thread-msg from-user' + (side === 'user' ? ' mine' : '')}>
      <span>{who('user', side)} · {ticket.date}</span><p>{ticket.question}</p>
    </li>
    {(ticket.messages ?? []).map(m => m.from === 'event'
      ? <li key={m.id} className="thread-event">{who(m.by, side)} {EVENTS[m.event]} · {m.date}</li>
      : <li key={m.id} className={'thread-msg from-' + m.from + (m.from === side ? ' mine' : '')}>
          <span>{who(m.from, side)} · {m.date}</span><p>{m.text}</p>
        </li>)}
  </ol>;
}

export function TicketComposer({ ticket, side, dirtyRef, onSend, onStatus }) {
  const [text, setText] = useState('');
  const dirty = text.trim().length > 0;
  const support = side === 'support';
  const resolved = ticket.status === 'Resolved';
  useEffect(() => { dirtyRef.current = dirty; }, [dirty, dirtyRef]);
  useEffect(() => () => { dirtyRef.current = false; }, [dirtyRef]);

  function send(resolve = false) {
    onSend(ticket.id, text, resolve);
    setText('');
  }

  return <div className="ticket-composer">
    <div className="field">
      <textarea aria-label={support ? 'Reply to the user' : 'Reply to support'} rows={3} value={text}
        placeholder={support ? 'Write a reply to the user…' : resolved ? 'Still need help? Replying reopens this ticket.' : 'Write a reply to support…'}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && dirty) { e.preventDefault(); send(); } }} />
    </div>
    <div className="ticket-reply-actions">
      <button className="primary" disabled={!dirty} onClick={() => send()}><Icon name="send" /> Send</button>
      {support && !resolved && <button className="ghost" disabled={!dirty} onClick={() => send(true)}>Send and resolve</button>}
      <span className="spacer" />
      {resolved
        ? support && <button className="text-button" onClick={() => onStatus(ticket.id, 'Open')}>Reopen</button>
        : <button className="text-button" onClick={() => onStatus(ticket.id, 'Resolved')}>{support ? 'Resolve without reply' : 'Mark as resolved'}</button>}
    </div>
  </div>;
}
