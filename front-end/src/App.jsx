import React, { useCallback, useEffect, useRef, useState } from 'react';
import TopNav from './components/TopNav.jsx';
import Chat from './components/Chat.jsx';
import SupportWidget from './components/SupportWidget.jsx';
import { KnowledgeBase, SupportTickets } from './components/Admin.jsx';
import { DocumentLibrary, MyTickets } from './components/Library.jsx';
import Drawer from './components/Drawer.jsx';
import Login from './components/Login.jsx';
import UploadReview from './components/UploadReview.jsx';
import { addSection, findSectionByName, moveDocument, replaceInSections, syncSections } from './services/sections.js';
import { clearSession, loadSession, loginAdmin, logoutAdmin, saveSession } from './services/auth.js';
import {
  addTicketMessage, availableDocuments, createTicket, findOpenTicket, loadWorkspace, markTicketSeen, prepareDocument, queryDocuments,
  saveWorkspace, setTicketStatus, uid, unreadFor
} from './services/demo.js';
import { seedDocuments } from './services/seed.js';
import { articleKey, parseRoute, routeHash } from './services/router.js';
import { slugify } from './services/knowledge.js';
import useExitTransition from './hooks/useExitTransition.js';

const ADMIN_VIEWS = ['documents', 'tickets'];

function useHashRoute() {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function go(route, replace = false) {
  const hash = routeHash(route);
  if (window.location.hash === hash) return;
  if (!replace) { window.location.hash = hash; return; }
  window.history.replaceState(null, '', hash);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

export default function App() {
  const [workspace, setWorkspace] = useState(() => loadWorkspace(seedDocuments));
  const route = useHashRoute();
  const [busyId, setBusyId] = useState(null);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [session, setSession] = useState(loadSession);
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingView, setPendingView] = useState('documents');
  const [review, setReview] = useState(null);
  const inputRef = useRef(null);
  const uploadScope = useRef('shared');
  const toastTimer = useRef(null);
  const { documents, conversations, tickets, activeId, sections } = workspace;
  const active = conversations.find(c => c.id === activeId);
  const shared = documents.filter(d => d.scope === 'shared');
  const view = ADMIN_VIEWS.includes(route.view) && !session ? 'library' : route.view;
  const adminMode = ADMIN_VIEWS.includes(view);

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

  const closeLogin = useCallback(() => {
    setLoginOpen(false);
    if (ADMIN_VIEWS.includes(parseRoute(window.location.hash).view)) go({ view: 'library' }, true);
  }, []);
  const closeReview = useCallback(() => setReview(null), []);
  function navigate(next) {
    if (ADMIN_VIEWS.includes(next) && !session) {
      setPendingView(next);
      setLoginOpen(true);
      return;
    }
    go({ view: next });
  }
  async function handleLogin(credentials) {
    const next = await loginAdmin(credentials);
    saveSession(next);
    setSession(next);
    setLoginOpen(false);
    go({ view: pendingView });
  }
  function logout() {
    const current = session;
    go({ view: 'library' }, true);
    clearSession();
    setSession(null);
    setLoginOpen(false);
    logoutAdmin(current);
    notify('Signed out.');
  }
  useEffect(() => {
    if (session || !ADMIN_VIEWS.includes(route.view)) return;
    setPendingView(route.view);
    setLoginOpen(true);
  }, [session, route.view]);
  function newChat() { setWorkspace(w => ({ ...w, activeId: null })); navigate('chat'); }
  function openConversation(id) { setWorkspace(w => ({ ...w, activeId: id })); setModal(null); navigate('chat'); }
  function renameConversation(id, title) {
    setWorkspace(w => ({ ...w, conversations: w.conversations.map(c => c.id === id ? { ...c, title } : c) }));
  }
  function deleteConversation(conversation) {
    if (!window.confirm('Delete “' + conversation.title + '”? Its messages and attached documents will be removed.')) return;
    setWorkspace(w => ({
      ...w,
      conversations: w.conversations.filter(c => c.id !== conversation.id),
      documents: w.documents.filter(d => d.scope !== conversation.id),
      activeId: w.activeId === conversation.id ? null : w.activeId,
    }));
    notify('Conversation deleted.');
  }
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
        const existing = result.outcome === 'unanswered' ? findOpenTicket(w.tickets, question) : null;
        if (existing) {
          message.ticket = existing.id;
          message.existing = true;
          message.text = 'This question is already with our support team as ' + existing.id + '. Their reply will appear with the ticket.';
        } else if (result.outcome === 'unanswered') {
          ticket = createTicket(w.tickets, { question, conversation: id });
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
    const failed = results.flatMap((r, i) => r.status === 'rejected'
      ? [{ name: files[i].name, reason: files[i].size > 5 * 1024 * 1024 ? 'Larger than 5 MB' : 'Could not be read' }] : []);
    if (scope === 'shared') {
      setReview({ docs: added, failed });
      return;
    }
    setWorkspace(w => ({ ...w, documents: [...w.documents, ...added] }));
    notify(added.length + ' document' + (added.length === 1 ? '' : 's') + ' added.' + (failed.length ? ' ' + failed.length + ' could not be read or exceeded 5 MB.' : ''));
  }
  function publishUploads(rows) {
    const replacedIds = rows.filter(row => row.replaceId).map(row => row.replaceId);
    setWorkspace(w => {
      let next = w.sections;
      const placements = rows.map(row => {
        if (row.replaceId) return null;
        if (!row.newName) return row.sectionId;
        const existing = findSectionByName(next, row.newName);
        if (existing) return existing.id;
        const result = addSection(next, row.newName);
        next = result.sections;
        return result.id;
      });
      const added = rows.map(row => ({ ...row.doc, title: row.title.trim() || undefined, summary: row.summary.trim() || undefined }));
      const docs = [...w.documents.filter(d => !replacedIds.includes(d.id)), ...added];
      added.forEach((doc, i) => { if (rows[i].replaceId) next = replaceInSections(next, rows[i].replaceId, doc.id); });
      next = syncSections(next, docs);
      added.forEach((doc, i) => { if (!rows[i].replaceId) next = moveDocument(next, doc.id, placements[i]); });
      return { ...w, documents: docs, sections: next };
    });
    setReview(null);
    const published = rows.length - replacedIds.length;
    notify(replacedIds.length
      ? published + ' published, ' + replacedIds.length + ' replaced.'
      : rows.length + ' document' + (rows.length === 1 ? '' : 's') + ' published.');
  }
  function updateSections(next) { setWorkspace(w => ({ ...w, sections: next })); }
  function removeDocument(id) {
    setWorkspace(w => {
      const docs = w.documents.filter(d => d.id !== id);
      return { ...w, documents: docs, sections: syncSections(w.sections, docs) };
    });
  }
  function deleteDocument(doc) {
    if (window.confirm('Remove ' + doc.name + ' from the shared knowledge base?')) {
      removeDocument(doc.id); notify('Document removed.');
    }
  }
  function sendTicketMessage(id, text, resolve = false) {
    const from = adminMode ? 'support' : 'user';
    const reopening = !adminMode && tickets.find(t => t.id === id)?.status === 'Resolved';
    setWorkspace(w => ({ ...w, tickets: addTicketMessage(w.tickets, id, { from, text, resolve }) }));
    notify(resolve ? 'Reply sent and ticket resolved.' : reopening ? 'Message sent. Your ticket is open again.' : adminMode ? 'Reply sent.' : 'Message sent to support.');
  }
  function changeTicketStatus(id, status) {
    setWorkspace(w => ({ ...w, tickets: setTicketStatus(w.tickets, id, status, adminMode ? 'support' : 'user') }));
    notify(status === 'Resolved' ? 'Ticket resolved.' : 'Ticket reopened.');
  }
  function createSupportRequest(text) {
    const question = text.trim();
    if (!question) return;
    setWorkspace(w => ({
      ...w,
      tickets: [createTicket(w.tickets, { question }), ...w.tickets],
    }));
    notify('Request sent. The support team will follow up on your ticket.');
  }

  const showDoc = data => setModal({ type: 'document', data });
  const showSource = data => setModal({ type: 'source', data });
  function showTicket(id) {
    setModal({ type: 'ticket', data: id });
    const side = adminMode ? 'support' : 'user';
    if (tickets.some(t => t.id === id && unreadFor(t, side))) {
      setWorkspace(w => ({ ...w, tickets: markTicketSeen(w.tickets, id, side) }));
    }
  }
  const sourceShared = modal?.type === 'source' && shared.some(d => d.id === modal.data.doc);
  function openSourceArticle(source) {
    setModal(null);
    go({ view: 'library', article: articleKey(source.doc), heading: source.heading ? slugify(source.heading) : null });
  }
  const openTickets = tickets.filter(t => t.status === 'Open').length;
  const unreadReplies = tickets.filter(t => unreadFor(t, 'user')).length;
  const unresolvedTickets = tickets.filter(t => t.status !== 'Resolved').length;
  const modalTicket = modal?.type === 'ticket' ? tickets.find(t => t.id === modal.data) : null;
  const [loginShown, loginClosing] = useExitTransition(loginOpen);
  const [reviewShown, reviewClosing] = useExitTransition(review);
  const [toastText, toastClosing] = useExitTransition(notice, 200);

  return <>
    <div className="shell">
      <TopNav view={view} session={session} admin={adminMode} openTickets={openTickets} unreadReplies={unreadReplies} onNavigate={navigate} onAdmin={() => navigate('documents')} onLogout={logout} />
      <main id="content">
        {view === 'chat' && <Chat key={activeId ?? 'new'} conversation={active} conversations={conversations} activeId={activeId} onNew={newChat} onConversation={openConversation} onRenameConversation={renameConversation} onDeleteConversation={deleteConversation} attachments={documents.filter(d => d.scope === activeId)} tickets={tickets} busy={!!busyId} onAsk={ask} onUpload={() => chooseFiles('chat')} onRemove={removeDocument} onSource={showSource} onTicket={showTicket} />}
        {view === 'library' && <DocumentLibrary documents={shared} sections={sections} article={route.article} heading={route.heading}
          onOpen={(article, heading) => go({ view: 'library', article, heading })} />}
        {view === 'requests' && <MyTickets tickets={tickets} onTicket={showTicket} />}
        {view === 'documents' && session && <KnowledgeBase documents={shared} sections={sections} onSections={updateSections} onUpload={() => chooseFiles('shared')} onDrop={files => upload(files, 'shared')} onDocument={showDoc} onDelete={deleteDocument} />}
        {view === 'tickets' && session && <SupportTickets tickets={tickets} onTicket={showTicket} />}
      </main>
    </div>
    {!adminMode && <SupportWidget tickets={tickets} openCount={unresolvedTickets} unreadCount={unreadReplies} onSubmit={createSupportRequest} onTicket={showTicket} onViewAll={() => navigate('requests')} />}
    <Drawer modal={modal} ticket={modalTicket} conversation={modalTicket?.conversation ? conversations.find(c => c.id === modalTicket.conversation) : null}
      admin={adminMode} onClose={closeDrawer} onConversation={openConversation}
      onSendMessage={sendTicketMessage} onTicketStatus={changeTicketStatus}
      onOpenArticle={sourceShared ? openSourceArticle : null} />
    {loginShown && <Login closing={loginClosing} onSubmit={handleLogin} onCancel={closeLogin} />}
    {reviewShown && <UploadReview closing={reviewClosing} docs={reviewShown.docs} failed={reviewShown.failed} sections={sections} existing={shared} onPublish={publishUploads} onCancel={closeReview} />}
    <div id="toast" key={toastText} role="status" className={toastText ? (toastClosing ? 'show closing' : 'show') : ''}>{toastText}</div>
    <input ref={inputRef} type="file" multiple accept=".txt,.md,.csv,.json,.html,.pdf,.docx" hidden onChange={e => { upload([...e.target.files], uploadScope.current); e.target.value = ''; }} />
  </>;
}
