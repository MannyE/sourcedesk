import React, { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

function initials(session) {
  const source = (session.name || session.email || 'SD').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function TopNav({ view, session, admin, openTickets, unreadReplies, onNavigate, onAdmin, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen && !accountOpen) return;
    function close() { setMenuOpen(false); setAccountOpen(false); }
    function onPointer(e) { if (!e.target.closest('.topnav')) close(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen, accountOpen]);

  useEffect(() => { if (!session) setAccountOpen(false); }, [session]);

  function go(key) {
    setMenuOpen(false);
    setAccountOpen(false);
    onNavigate(key);
  }

  const workspaceTabs = [
    ['library', 'book', 'Knowledge base'],
    ['chat', 'chat', 'Assistant'],
    ['requests', 'ticket', 'My tickets', unreadReplies],
  ];
  const adminTabs = [
    ['documents', 'folder', 'Manage documents'],
    ['tickets', 'ticket', 'Ticket queue', openTickets],
  ];

  const tab = ([key, icon, label, count]) => <button key={key} className={'tab' + (view === key ? ' active' : '')} aria-current={view === key ? 'page' : undefined} onClick={() => go(key)}>
    <Icon name={icon} /><span>{label}</span>{count ? <span key={count} className="tab-count">{count}</span> : null}
  </button>;

  return <header className="topnav">
    <button className="brand" onClick={() => go(admin ? 'documents' : 'library')} aria-label={admin ? 'SourceDesk admin portal' : 'SourceDesk knowledge base'}>
      <span className="logo"><Icon name="layers" /></span>
      <span className="wordmark">source<span>desk.</span></span>
      {admin && <span className="brand-tag">Admin</span>}
    </button>

    <nav className={'tabs' + (menuOpen ? ' open' : '')} aria-label="Main">
      {(admin ? adminTabs : workspaceTabs).map(tab)}
    </nav>

    <div className="nav-actions">
      {admin
        ? <div className="account">
            <button className="avatar-button" aria-label="Account" aria-haspopup="menu" aria-expanded={accountOpen} onClick={() => { setMenuOpen(false); setAccountOpen(o => !o); }}>
              <span className="avatar">{initials(session)}</span><Icon name="chevron" />
            </button>
            {accountOpen && <div className="menu" role="menu">
              <div className="menu-head"><strong>{session.name}</strong><small>{session.email}</small></div>
              <button role="menuitem" onClick={() => go('library')}><Icon name="book" /> Back to site</button>
              <button role="menuitem" onClick={() => { setAccountOpen(false); onLogout(); }}><Icon name="logout" /> Log out</button>
            </div>}
          </div>
        : <button className="ghost" onClick={() => { setMenuOpen(false); onAdmin(); }}><Icon name="settings" /><span className="label">Admin portal</span></button>}
      <button className="menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => { setAccountOpen(false); setMenuOpen(o => !o); }}>
        <Icon name={menuOpen ? 'x' : 'menu'} />
      </button>
    </div>
  </header>;
}
