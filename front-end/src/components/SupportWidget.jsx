import React, { useEffect, useId, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { Status } from './Admin.jsx';
import { lastMessage, statusLabel, unreadFor } from '../services/demo.js';
import useExitTransition from '../hooks/useExitTransition.js';

const RECENT = 5;

export default function SupportWidget({ tickets, openCount, unreadCount = 0, onSubmit, onTicket, onViewAll }) {
  const [open, setOpen] = useState(false);
  const [panelShown, panelClosing] = useExitTransition(open, 160);
  const [text, setText] = useState('');
  const rootRef = useRef(null);
  const fieldRef = useRef(null);
  const fieldId = useId();

  useEffect(() => {
    if (!open) return;
    fieldRef.current?.focus();
    function onPointer(e) { if (!rootRef.current?.contains(e.target)) setOpen(false); }
    function onKey(e) { if (e.key === 'Escape') setOpen(false); }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSubmit(text);
    setText('');
  }

  return <div className="support" ref={rootRef}>
    {panelShown && <section className={'support-panel' + (panelClosing ? ' closing' : '')} role="dialog" aria-label="Support">
      <div className="support-head">
        <div><strong>Support</strong><small><span className="dot" /> Monday to Friday, 9 AM to 5 PM ET</small></div>
        <button className="close" aria-label="Close support" onClick={() => setOpen(false)}><Icon name="x" /></button>
      </div>
      <div className="support-body">
        <form className="support-form" onSubmit={send}>
          <label htmlFor={fieldId}>Contact support</label>
          <textarea id={fieldId} ref={fieldRef} rows={3} placeholder="Describe what you need help with…" value={text}
            onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); }} />
          <div className="support-form-foot">
            <small>We usually reply within one business day.</small>
            <button className="send" type="submit" disabled={!text.trim()}>Send <Icon name="send" /></button>
          </div>
        </form>
        <div className="support-section"><span>Your tickets</span>{tickets.length > 0 && <button className="link" onClick={() => { setOpen(false); onViewAll(); }}>See all tickets</button>}</div>
        {tickets.length
          ? tickets.slice(0, RECENT).map(t => <button key={t.id} className="support-ticket" onClick={() => { setOpen(false); onTicket(t.id); }}>
              <span><strong>{t.question}</strong><small>{t.id} · {lastMessage(t)?.from === 'support' ? 'Support replied' : t.date}</small></span>
              {unreadFor(t, 'user') ? <span className="new-reply">New reply</span> : <Status value={t.status} label={statusLabel(t.status, 'user')} />}
            </button>)
          : <p className="support-empty">No tickets yet. Questions the assistant can’t answer, and requests you send here, will show up in this list.</p>}
      </div>
    </section>}
    <button className="support-fab" aria-label={open ? 'Close support' : 'Open support'} aria-expanded={open} onClick={() => setOpen(o => !o)}>
      <Icon key={open ? 'x' : 'help'} name={open ? 'x' : 'help'} />
      {!open && (unreadCount > 0
        ? <span key={'u' + unreadCount} className="support-badge unread" aria-label={unreadCount + ' new repl' + (unreadCount === 1 ? 'y' : 'ies')}>{unreadCount}</span>
        : openCount > 0 && <span key={'o' + openCount} className="support-badge" aria-label={openCount + ' open tickets'}>{openCount}</span>)}
    </button>
  </div>;
}
