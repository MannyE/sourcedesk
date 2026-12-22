import React, { useCallback, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import ConversationRail from './ConversationRail.jsx';
import { WAITING } from '../services/demo.js';

const suggestions = [
  ['book', 'How do I add a camera?', 'Setup'],
  ['shield', 'How long is video stored?', 'Recording'],
  ['clock', 'What are the support response times?', 'Support policy'],
  ['ticket', 'Do you offer custom API integrations?', 'Try an unanswered question'],
];

function Message({ message, onSource, onTicket, tickets }) {
  if (message.role === 'user') return <div className="message user"><div className="bubble">{message.text}</div></div>;
  const ticket = tickets.find(t => t.id === message.ticket);
  return <div className="message">
    <div className="assistant-avatar"><Icon name="spark" /></div>
    <div className="answer-body">
      <div className="answer-top">SourceDesk <small>{message.ticket ? 'Escalated to support' : 'Document excerpt'}</small></div>
      <div className="answer-text">
        {message.sources?.length ? <>
          Here's what I found in the available documents:
          {message.sources.map((source, i) => <p className="source-passage" key={source.doc + '-' + source.part}>{source.excerpt}
            <button className="citation" onClick={() => onSource(source)}>[{i + 1}]</button>
          </p>)}
        </> : message.text}
      </div>
      {!!message.sources?.length && <><div className="sources">SOURCES</div><div className="source-row">
        {message.sources.map((source, i) => <button className="source-chip" key={source.doc + '-' + source.part} onClick={() => onSource(source)}><Icon name="file" /> {i + 1}. {source.name}</button>)}
      </div></>}
      {message.ticket && <div className="ticket-card"><Icon name="ticket" /><div><strong>Ticket {message.ticket}{message.existing ? '' : ' created'}</strong><small>{ticket?.status === 'Resolved' ? 'Resolved' : ticket?.status === WAITING ? 'Support replied · Awaiting your reply' : 'Open · Awaiting support review'}</small></div><button onClick={() => onTicket(message.ticket)}>View ticket</button></div>}
    </div>
  </div>;
}

export default function Chat({ conversation, conversations, activeId, onNew, onConversation, onRenameConversation, onDeleteConversation, attachments, tickets, busy, onAsk, onUpload, onRemove, onSource, onTicket }) {
  const [question, setQuestion] = useState('');
  const [railOpen, setRailOpen] = useState(false);
  const scrollRef = useRef(null);
  const messages = conversation?.messages ?? [];
  const closeRail = useCallback(() => setRailOpen(false), []);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages.length, busy]);
  function submit(e) { e.preventDefault(); if (question.trim() && !busy) { onAsk(question); setQuestion(''); } }
  return <div className="chatlayout">
    <ConversationRail conversations={conversations} activeId={activeId} open={railOpen} onClose={closeRail}
      onNew={() => { setRailOpen(false); onNew(); }} onConversation={id => { setRailOpen(false); onConversation(id); }}
      onRename={onRenameConversation} onDelete={onDeleteConversation} />
    <section className="chat-main">
      <div className="chat-toolbar"><button className="ghost" onClick={() => setRailOpen(true)}><Icon name="sidebar" /> Conversations</button></div>
      <div className="chat-scroll" ref={scrollRef} aria-live="polite">
        {messages.length ? <div className="messages">{messages.map(m => <Message key={m.id} message={m} tickets={tickets} onSource={onSource} onTicket={onTicket} />)}
          {busy && <div className="message"><div className="assistant-avatar"><Icon name="spark" /></div><div className="answer-body thinking"><span className="typing" aria-hidden="true"><i /><i /><i /></span> Searching documents…</div></div>}
        </div> : <div className="welcome">
          <div className="welcome-symbol"><Icon name="spark" /></div>
          <div className="eyebrow">DOCUMENT-GROUNDED ASSISTANT</div>
          <h1>How can I help you today?</h1>
          <p className="sub">Ask about your documents and get answers backed by sources. If we can’t find an answer, we’ll open a support ticket for you.</p>
          <div className="suggest-label">Try asking a question</div>
          <div className="suggestions">{suggestions.map(([icon, text, tag]) => <button key={text} className="suggestion" disabled={busy} onClick={() => onAsk(text)}>
            <span className="tile-icon"><Icon name={icon} /></span><span><strong>{text}</strong><small>{tag}</small></span>
          </button>)}</div>
        </div>}
      </div>
      <div className="composer-wrap">
        <form className="composer" onSubmit={submit}>
          <textarea aria-label="Your question" placeholder="Ask a question about your documents..." value={question} rows={2} onChange={e => setQuestion(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) submit(e); }} />
          <div className="upload-tags">{attachments.map(d => <span className="tag upload-tag" key={d.id}>{d.name} <button type="button" aria-label={'Remove ' + d.name} onClick={() => onRemove(d.id)}>×</button></span>)}</div>
          <div className="composer-tools"><button className="attach" type="button" onClick={onUpload}><Icon name="attach" /> Attach documents</button>
            <button className="send" type="submit" disabled={busy || !question.trim()}>Send <Icon name="send" /></button>
          </div>
        </form>
        <div className="composer-note">Answers use available sources • Unanswered questions create tickets</div>
      </div>
    </section>
  </div>;
}
