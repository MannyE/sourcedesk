import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const suggestions = [
  ['book', 'How do I create a workspace?', 'Getting started'],
  ['shield', 'What is the refund policy?', 'Billing & plans'],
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
      {message.ticket && <div className="ticket-card"><Icon name="ticket" /><div><strong>Ticket {message.ticket} created</strong><small>{ticket?.status ?? 'Open'} · {ticket?.status === 'Resolved' ? 'Review complete' : 'Awaiting support review'}</small></div><button onClick={() => onTicket(message.ticket)}>View ticket</button></div>}
    </div>
  </div>;
}

export default function Chat({ conversation, documents, attachments, tickets, busy, onAsk, onUpload, onRemove, onDocument, onSource, onTicket, onManage }) {
  const [question, setQuestion] = useState('');
  const scrollRef = useRef(null);
  const messages = conversation?.messages ?? [];
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages.length, busy]);
  function submit(e) { e.preventDefault(); if (question.trim() && !busy) { onAsk(question); setQuestion(''); } }
  return <div className="chatlayout">
    <section className="chat-main">
      <div className="chat-scroll" ref={scrollRef} aria-live="polite">
        {messages.length ? <div className="messages">{messages.map(m => <Message key={m.id} message={m} tickets={tickets} onSource={onSource} onTicket={onTicket} />)}
          {busy && <div className="message"><div className="assistant-avatar"><Icon name="spark" /></div><div className="answer-body">Searching documents…</div></div>}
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
    <aside className="context">
      <div className="context-title"><Icon name="book" /> Knowledge context</div>
      <p>Documents available to your assistant in this conversation.</p>
      <div className="context-header"><span>AVAILABLE SOURCES</span><span>{documents.filter(d => d.status === 'Indexed').length} indexed</span></div>
      {documents.map(d => <button key={d.id} className="mini-doc" onClick={() => onDocument(d)}><div className="fileicon"><Icon name="file" /></div><div><strong>{d.name}</strong><small>{d.status} · {d.size}</small></div></button>)}
      {!documents.length && <p>No documents yet. Attach a document or add one in the admin portal.</p>}
      <button className="ghost manage-docs" onClick={onManage}><Icon name="folder" /> Manage documents</button>
      <div className="context-info"><strong><Icon name="shield" /> Grounded by design</strong><p>Check the original passage behind each answer. Missing information is routed to support instead of guessed.</p></div>
    </aside>
  </div>;
}
