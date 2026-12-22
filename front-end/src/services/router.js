// Hash routes, so reloads keep the current page and the browser Back button works.
//   #/kb, #/kb/:article, #/kb/:article/:heading   Knowledge base
//   #/assistant                                    Assistant
//   #/tickets                                      The user's tickets
//   #/admin/documents, #/admin/tickets             Admin portal

export const articleKey = id => String(id).replace(/^kb-/, '');

export function parseRoute(hash = '') {
  const [first, second, third] = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(part => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  const route = { view: 'library', article: null, heading: null };
  if (first === 'admin' && (second === 'documents' || second === 'tickets')) return { ...route, view: second };
  if (first === 'assistant') return { ...route, view: 'chat' };
  if (first === 'tickets') return { ...route, view: 'requests' };
  if (first === 'kb') return { ...route, article: second ?? null, heading: second && third ? third : null };
  return route;
}

export function routeHash({ view, article, heading } = {}) {
  if (view === 'documents' || view === 'tickets') return '#/admin/' + view;
  if (view === 'chat') return '#/assistant';
  if (view === 'requests') return '#/tickets';
  if (!article) return '#/kb';
  return '#/kb/' + encodeURIComponent(article) + (heading ? '/' + encodeURIComponent(heading) : '');
}
