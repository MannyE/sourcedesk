import React from 'react';
import Icon from './Icon.jsx';

export default function Sidebar({ view, conversations, documents, tickets, activeId, onNavigate, onNew, onConversation, mobileOpen }) {
  const links = [
    ['chat', 'chat', 'Ask assistant'],
    ['documents', 'folder', 'Knowledge base', documents.length],
    ['tickets', 'ticket', 'Support tickets', tickets.filter(t => t.status === 'Open').length],
  ];
  return <aside className={'sidebar' + (mobileOpen ? ' open' : '')}>
    <div className="brand"><div className="logo"><Icon name="layers" /></div><div>source<span>desk.</span><small>KNOWLEDGE WORKSPACE</small></div></div>
    <button className="new-chat" onClick={onNew}><Icon name="plus" /> New conversation</button>
    <div className="nav-label">WORKSPACE</div>
    {links.map(([key, icon, label, count]) => <button key={key} className={'nav' + (view === key ? ' active' : '')} onClick={() => onNavigate(key)}>
      <Icon name={icon} /> {label}{count !== undefined && <span className="nav-count">{count}</span>}
    </button>)}
    <div className="nav-label history-label">RECENT CONVERSATIONS</div>
    <div className="history">{conversations.length ? conversations.map(c =>
      <button key={c.id} className={c.id === activeId && view === 'chat' ? 'selected' : ''} onClick={() => onConversation(c.id)}><Icon name="chat" /> {c.title}</button>
    ) : <div className="empty">No conversations yet</div>}</div>
    <div className="sidebar-bottom"><div className="demo-note"><span className="dot" /> Local demo workspace</div>
      <div className="profile"><div className="avatar">SD</div><div><strong>Workspace admin</strong><small>Demo account</small></div><span><Icon name="chevron" /></span></div>
    </div>
  </aside>;
}
