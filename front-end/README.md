# SourceDesk

A standalone React + Vite frontend for a document-grounded support chatbot with a knowledge-base admin portal and support ticket queue.

## Run locally

Install Node.js 18+ (Node 22 LTS recommended), then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To check and build the production frontend:

```bash
npm test
npm run build
npm run preview
```

The production assets are generated in `dist/`. You can deploy these as static assets to Cloudflare Pages or a Worker with static assets.

## Project layout

```
src/
  App.jsx                Workspace state and actions
  main.jsx               React entry point
  styles.css             Responsive SourceDesk design
  components/
    Sidebar.jsx          Navigation and conversation history
    Chat.jsx             Messages, citations, and attachments
    Admin.jsx            Document management and ticket queue
    Drawer.jsx           Document excerpts and ticket details
    Icon.jsx             UI icons
  services/
    demo.js              Local storage, text parsing, retrieval
    seed.js              Sample knowledge-base documents
tests/
  retrieval.test.js      Retrieval and document-scope tests
```

## Demo workflow

- Select “What is the refund policy?” to see a cited response. Click the citation to see its original passage.
- Select “Do you offer custom API integrations?” in a new conversation to see an unanswered question create a support ticket.
- Visit Admin portal → Knowledge base to add, inspect, search, or remove shared documents.
- Visit Support tickets to view, resolve, or reopen tickets.
- Attach TXT, Markdown, CSV, JSON, or HTML documents in an individual conversation. Those attachments are scoped to that conversation. Admin uploads are shared across conversations in the browser.

This is a frontend prototype: no authentication, real embeddings, LLM, database, or external support service is configured. Local storage persists demo data only on the current browser. PDF and DOCX uploads register metadata but are not parsed or retained as binary files; their status remains “Needs processing”. Do not use this build as a production document system.

## Connect your Cloudflare RAG backend

The demo logic is isolated in `src/services/demo.js`. Replace demo retrieval with HTTP calls and migrate the document/ticket/conversation persistence from local storage to API calls. Keep the React components; change the service and state operations in `App.jsx`.

Suggested API contract (not implemented):

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/documents | List authorized documents and indexing status |
| POST | /api/documents | Upload multipart file and begin ingestion; returns document metadata |
| DELETE | /api/documents/:id | Delete document, metadata and corresponding vectors |
| POST | /api/chat | Answer with citations or return an actual server-created ticket |
| GET | /api/tickets | List support tickets (admin only) |
| PATCH | /api/tickets/:id | Resolve or reopen tickets |

An example chat response shape for a successful retrieval:

```json
{
  "outcome": "answered",
  "answer": "Your refund request must be within 14 days.",
  "sources": [
    {"doc": "doc-123", "name": "Billing & Plans.md", "part": 2, "excerpt": "You may request a refund within 14 days of your initial purchase."}
  ]
}
```

And a response for an unanswered question:

```json
{
  "outcome": "unanswered",
  "answer": "The documents do not contain enough information to answer.",
  "ticket": {"id": "SD-1001", "status": "Open"}
}
```

Adapt the message renderer to use the server's generated answer and citations rather than the demo's extractive passages. On escalation, rely on the server-created ticket; do not also create one in the frontend.

Cloudflare responsibilities:
- Workers: authenticated API, upload validation, orchestration and support escalation.
- R2: actual source files.
- D1: document metadata, chunks, conversations and tickets.
- Vectorize: semantic retrieval over document chunk embeddings.
- Workers AI: embeddings and grounded answer generation.

Enforce user/admin permissions, private attachment scope, file limits, and ticket idempotency server-side. Never put credentials or secret keys in the React bundle.
