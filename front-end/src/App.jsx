import React, { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Chat from './components/Chat.jsx';
import { KnowledgeBase, SupportTickets } from './components/Admin.jsx';
import Drawer from './components/Drawer.jsx';
import Icon from './components/Icon.jsx';
import {
  availableDocuments, formatDate, loadWorkspace, prepareDocument, queryDocuments, saveWorkspace, uid
} from './services/demo.js';

export default function App() {
  const [workspace, setWorkspace] = useState(loadWorkspace);
  const [view, setView] = useState('chat');
  const [busyId, setBusyId] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const inputRef = useRef(null);
  const uploadScope = useRef('shared');
  const toastTimer = useRef(null);
  const { documents, conversations, tickets, activeId } = workspace;
  const active = conversations.find(c => c.id === activeId);
  const shared = documents.filter(d => d.scope === 'shared');
  const available = availableDocuments(documents, activeId);

  function notify(message) {
    setNotice(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setNotice(''), 3500);
  }
  useEffect(() => {
    try { saveWorkspace(workspace); }
    catch { notify('Browser storage is full. Changes may not persist.'); }
  }, [workspace]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function navigate(next) { setView(next); setMobileOpen(false); }
  function newChat() { setWorkspace(w => ({ ...w, activeId: null })); navigate('chat'); }
  function openConversation(id) { setWorkspace(w => ({ ...w, activeId: id })); setModal(null); navigate('chat'); }
  const closeDrawer = useCallback(() => setModal(null), []);

  async function ask(rawQuestion) {
    const question = rawQuestion.trim();
    if (!question || busyId) return;
    const id = activeId || uid();
    const userMessage = { id: uid(), role: 'user', text: question };
    setBusyId(id);
    setWorkspace(w => {
      const old = w.conversations.find(c => c.id === id);
      const conversation = old
        ? { ...old, title: old.messages.length ? old.title : question.slice(0, 64), messages: [...old.messages, userMessage] }
        : { id, title: question.slice(0, 64), messages: [userMessage] };
      return { ...w, activeId: id, conversations: [conversation, ...w.conversations.filter(c => c.id !== id)] };
    });
    try {
      const result = await queryDocuments(question, availableDocuments(documents, id));
      setWorkspace(w => {
        let ticket;
        const message = { id: uid(), role: 'assistant', sources: result.sources };
        if (result.outcome === 'unanswered') {
          ticket = { id: 'SD-' + String(1001 + w.tickets.length), question, conversation: id, status: 'Open', date: formatDate() };
          message.ticket = ticket.id;
          message.text = 'I couldn’t find enough information in the available documents to answer this question reliably. I’ve opened a support ticket so a team member can review your request.';
        }
        return {
          ...w, tickets: ticket ? [ticket, ...w.tickets] : w.tickets,
          conversations: w.conversations.map(c => c.id === id ? { ...c, messages: [...c.messages, message] } : c)
        };
      });
    } catch {
      notify('Unable to search documents. Please try again.');
    } finally {
      setBusyId(null);
    }
  }

  function chooseFiles(scope) { uploadScope.current = scope; inputRef.current?.click(); }
  async function upload(files, scope) {
    if (!files.length) return;
    const id = scope === 'chat' ? activeId || uid() : 'shared';
    if (scope === 'chat' && !activeId) {
      setWorkspace(w => ({ ...w, activeId: id, conversations: [{ id, title: 'New conversation', messages: [] }, ...w.conversations] }));
    }
    const results = await Promise.allSettled(files.map(file => prepareDocument(file, id)));
    const added = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    setWorkspace(w => ({ ...w, documents: [...w.documents, ...added] }));
    const rejected = results.length - added.length;
    notify(added.length + ' document' + (added.length === 1 ? '' : 's') + ' added.' + (rejected ? ' ' + rejected + ' could not be read or exceeded 5 MB.' : ''));
  }
  function removeDocument(id) { setWorkspace(w => ({ ...w, documents: w.documents.filter(d => d.id !== id) })); }
  function deleteDocument(doc) {
    if (window.confirm('Remove ' + doc.name + ' from the shared knowledge base?')) {
      removeDocument(doc.id); notify('Document removed.');
    }
  }
  function resolveTicket(id) {
    setWorkspace(w => ({ ...w, tickets: w.tickets.map(t => t.id === id ? { ...t, status: t.status === 'Open' ? 'Resolved' : 'Open' } : t) }));
    notify('Ticket updated.');
  }

  const showDoc = data => setModal({ type: 'document', data });
  const showSource = data => setModal({ type: 'source', data });
  const showTicket = data => setModal({ type: 'ticket', data });

  return <>
    <div className="shell">
      <Sidebar view={view} conversations={conversations} documents={shared} tickets={tickets} activeId={activeId} mobileOpen={mobileOpen} onNavigate={navigate} onNew={newChat} onConversation={openConversation} />
      <main className="main">
        <header className="topbar"><div className="breadcrumbs">
          <button className="mobile-menu" aria-label="Menu" onClick={() => setMobileOpen(s => !s)}><Icon name="menu" /></button><span>Workspace</span><span><Icon name="chevron" /></span><strong>{{ chat: 'Assistant', documents: 'Knowledge base', tickets: 'Support tickets' }[view]}</strong>
        </div><div className="top-actions"><span className="online"><span className="dot" /> {shared.some(d => d.status === 'Indexed') ? 'Knowledge base ready' : 'No shared documents'}</span>
          <button className="ghost" onClick={() => navigate(view === 'chat' ? 'documents' : 'chat')}><Icon name={view === 'chat' ? 'settings' : 'chat'} /> {view === 'chat' ? 'Admin portal' : 'Back to assistant'}</button>
        </div></header>
        <div id="content">
          {view === 'chat' && <Chat key={activeId ?? 'new'} conversation={active} documents={available} attachments={documents.filter(d => d.scope === activeId)} tickets={tickets} busy={!!busyId} onAsk={ask} onUpload={() => chooseFiles('chat')} onRemove={removeDocument} onDocument={showDoc} onSource={showSource} onTicket={showTicket} onManage={() => navigate('documents')} />}
          {view === 'documents' && <KnowledgeBase documents={shared} onUpload={() => chooseFiles('shared')} onDrop={files => upload(files, 'shared')} onDocument={showDoc} onDelete={deleteDocument} />}
          {view === 'tickets' && <SupportTickets tickets={tickets} onTicket={showTicket} />}
        </div>
      </main>
    </div>
    <Drawer modal={modal} ticket={modal?.type === 'ticket' ? tickets.find(t => t.id === modal.data) : null} onClose={closeDrawer} onConversation={openConversation} onResolve={resolveTicket} />
    <div id="toast" role="status" style={{ display: notice ? 'block' : 'none' }}>{notice}</div>
    <input ref={inputRef} type="file" multiple accept=".txt,.md,.csv,.json,.html,.pdf,.docx" hidden onChange={e => { upload([...e.target.files], uploadScope.current); e.target.value = ''; }} />
  </>;
}
