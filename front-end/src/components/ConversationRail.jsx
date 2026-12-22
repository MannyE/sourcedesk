import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const COLLAPSED_KEY = 'sourcedesk.rail-collapsed';

function loadCollapsed() {
  try { return localStorage.getItem(COLLAPSED_KEY) === '1'; } catch { return false; }
}

function RenameInput({ conversation, onSave, onCancel }) {
  const [value, setValue] = useState(conversation.title);
  const done = useRef(false);
  function save() {
    if (done.current) return;
    done.current = true;
    if (value.trim() && value.trim() !== conversation.title) onSave(value.trim()); else onCancel();
  }
  return <input className="rename-input rail-rename" aria-label={'Rename ' + conversation.title} autoFocus value={value} maxLength={80}
    onChange={e => setValue(e.target.value)} onBlur={save}
    onKeyDown={e => {
      if (e.key === 'Enter') { e.preventDefault(); save(); }
      if (e.key === 'Escape') { e.stopPropagation(); done.current = true; onCancel(); }
    }} />;
}

export default function ConversationRail({ conversations, activeId, open, onClose, onNew, onConversation, onRename, onDelete }) {
  const [collapsed, setCollapsed] = useState(loadCollapsed);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0'); } catch { /* storage unavailable */ }
  }, [collapsed]);

  useEffect(() => {
    if (!open) return;
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return <>
    {open && <div className="rail-backdrop" onClick={onClose} />}
    <aside className={'rail' + (collapsed ? ' collapsed' : '') + (open ? ' open' : '')} aria-label="Conversations">
      <div className="rail-head">
        <button className="rail-new" onClick={onNew} title="New conversation"><Icon name="plus" /><span>New conversation</span></button>
        <button className="rail-toggle" onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? 'Expand conversations' : 'Collapse conversations'} aria-expanded={!collapsed} title={collapsed ? 'Expand' : 'Collapse'}>
          <Icon name="sidebar" />
        </button>
      </div>
      <div className="rail-label">Recent</div>
      <div className="rail-list">
        {conversations.length
          ? conversations.map(c => editing === c.id
            ? <RenameInput key={c.id} conversation={c} onSave={title => { onRename(c.id, title); setEditing(null); }} onCancel={() => setEditing(null)} />
            : <div key={c.id} className="rail-item">
                <button className={c.id === activeId ? 'active' : ''} aria-current={c.id === activeId ? 'page' : undefined} onClick={() => onConversation(c.id)} title={c.title}>
                  <Icon name="chat" /><span>{c.title}</span>
                </button>
                <div className="rail-actions">
                  <button className="rail-action" aria-label={'Rename ' + c.title} title="Rename" onClick={() => setEditing(c.id)}><Icon name="edit" /></button>
                  <button className="rail-action" aria-label={'Delete ' + c.title} title="Delete" onClick={() => onDelete(c)}><Icon name="trash" /></button>
                </div>
              </div>)
          : <p className="rail-empty">No conversations yet</p>}
      </div>
    </aside>
  </>;
}
