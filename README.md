# SourceDesk

**A document-grounded support assistant that answers with evidence and escalates when it cannot answer.**

SourceDesk is a support automation application designed to reduce repetitive support requests without sacrificing answer accuracy. Users read a knowledge base, ask an assistant questions about it, inspect the sources behind each answer, and get a support ticket when the documentation does not contain enough evidence to answer.

The project is being developed as a Cloudflare-native Retrieval-Augmented Generation (RAG) application. The current release is a working React frontend with a local retrieval and escalation demo. The demo knowledge base documents **Lumen Cloud Cameras**, a fictional cloud-managed security camera product.

> **Demo note:** In production, the admin portal would be a separate application on its own URL with its own sign-in, and nothing in the customer-facing app would link to it. It is included in this app, behind an **Admin portal** button, only so the whole flow can be explored in one place. Demo sign-in accepts any username and password. See [Admin portal and sign-in](#admin-portal-and-sign-in).

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Admin portal and sign-in](#admin-portal-and-sign-in)
- [URL routes](#url-routes)
- [Demo walkthrough](#demo-walkthrough)
- [Knowledge base content](#knowledge-base-content)
- [Project structure](#project-structure)
- [Backend API design](#backend-api-design)
- [Testing](#testing)
- [Development roadmap](#development-roadmap)
- [Current limitations](#current-limitations)

## Features

### Knowledge base (default page)

- Articles grouped by category, with search across titles, summaries, and article text.
- Formatted Markdown reading view with tables, callouts, and code blocks.
- An "On this page" table of contents on wide screens, plus previous and next article links.
- Every article has its own link (for example `#/kb/recording-and-storage`), so reloads and the browser Back button work.

### Assistant

- Conversational interface with a collapsible list of recent conversations. Conversations can be renamed or deleted; deleting one also removes its attached documents.
- Shared knowledge base plus documents attached to a single conversation.
- Answers built from document passages, with clickable citations that show the original text and the section it came from. **Open in knowledge base** jumps to that section of the article.
- Automatic ticket creation when retrieval does not find enough evidence. Asking the same unanswered question again links to the existing open ticket instead of creating another.
- Ticket status shown directly in the conversation.

### Support and My tickets

- A floating **Support** button in the bottom-right corner of every user page.
- A panel to send a request to the support team, with support hours.
- A list of the user's tickets and their status, plus a **My tickets** tab with the full list.
- Tickets are two-way conversations. The ticket details show the full thread, and the user can reply to support or select **Mark as resolved**. Replying to a resolved ticket reopens it.
- Unread support replies are marked **New reply**, and the Support button and My tickets tab show how many are unread. A ticket waiting on the user shows **Awaiting your reply**.

### Admin portal (demo only)

The admin portal is a separate area of the app. While in it, the navigation shows only **Manage documents** and **Ticket queue**. The Knowledge base, the Assistant, and the Support button are hidden. **Back to site** in the account menu returns to the user side, which never shows admin tabs.

- **Structure outline:** create, rename, reorder, and delete sections, and drag documents between and within them. Readers see the same order. Each document also has a **Move** menu for keyboard and touch users.
- **Upload review:** after choosing or dropping files, set each document's title, section (or a new section), and summary before publishing. Files that can't be read or exceed 5 MB are listed instead of silently skipped. A file with the same name as an existing document can **Replace existing**, keeping its place in the outline, or **Keep both**.
- Inspect, search, and remove shared knowledge-base documents, with processing status.
- A ticket queue of unanswered questions and support requests.
- Tickets have three statuses: **Open** (support needs to act), **Waiting on user**, and **Resolved**. The queue shows Open tickets by default, flags tickets where the user wrote back, and previews the latest message.
- Ticket details show the assistant conversation that led to the ticket, then the message thread. **Send** replies and sets Waiting on user, **Send and resolve** replies and resolves, and tickets can be resolved without a reply or reopened. Status changes appear in the thread for both sides. Closing the details with an unsent message asks before discarding it.

## Architecture

### Current implementation

The frontend is implemented with React and Vite. The demo service extracts text from supported files, splits Markdown into section-aware passages, searches for matching passages by keyword, and returns the original excerpts. The application creates a local ticket when no passage meets its matching threshold.

```mermaid
flowchart LR
    U[User] --> KB[Knowledge base]
    U --> C[Assistant]
    U --> SP[Support panel]
    A[Admin] --> K[Manage documents]
    A --> T[Ticket queue]
    C --> S[Demo service]
    K --> S
    S --> L[(Browser local storage)]
    S --> R{Matching passages?}
    R -->|Yes| E[Cited excerpts]
    R -->|No| Q[Create local ticket]
    SP --> Q
    E --> C
    Q --> T
```

This approach lets the frontend and its success and failure states be tested independently of the backend. It is keyword-based extractive retrieval, not vector search or LLM-generated answers.

### Target architecture: Cloudflare-native RAG

The planned backend separates document ingestion, knowledge retrieval, response generation, and support escalation.

#### Document ingestion

```mermaid
flowchart LR
    A[Admin uploads document] --> W[Cloudflare Worker API]
    W --> R[(R2 raw files)]
    W --> P[Parse and chunk text]
    P --> D[(D1 metadata and chunks)]
    P --> AI[Workers AI embeddings]
    AI --> V[(Vectorize index)]
```

1. An authorized admin uploads a document through the admin portal.
2. The Worker validates the file and stores the original in R2.
3. The document is parsed and split into chunks with source metadata.
4. Workers AI generates an embedding for each chunk.
5. Vectorize stores the embedding and its chunk identifier; D1 stores document metadata, chunk text, and ingestion status.
6. Once processing completes, the document becomes available for retrieval.

#### Question answering and escalation

```mermaid
flowchart TD
    U[User submits question] --> W[Cloudflare Worker API]
    W --> E[Workers AI query embedding]
    E --> V[Vectorize similarity search]
    V --> D[D1 retrieve authorized chunks]
    D --> G{Sufficient relevant evidence?}
    G -->|Yes| L[Workers AI grounded generation]
    L --> H{Answer supported by sources?}
    H -->|Yes| C[Return answer and citations]
    H -->|No| T[Create support ticket in D1]
    G -->|No| T
    T --> N[Return escalation and ticket ID]
    C --> U
    N --> U
    T --> A[Admin ticket queue]
```

The evidence check is a design requirement, not a guarantee that a model can always detect an unsupported answer. Retrieval thresholds, prompt design, citation validation, and evaluation will need to be developed and tested. The backend should avoid equating a high similarity score with a correct answer.

## Tech stack

| Layer | Technology | Responsibility | Status |
|---|---|---|---|
| Frontend | React 19 | Knowledge base, assistant, support panel, admin portal | Implemented |
| Markdown | react-markdown, remark-gfm | Rendering knowledge-base articles | Implemented |
| Build tooling | Vite | Development server and production assets | Implemented |
| Styling | CSS | Responsive interface | Implemented |
| Demo persistence | Browser local storage | Local documents, conversations, and tickets | Implemented |
| API and orchestration | Cloudflare Workers | Authentication, ingestion, retrieval, escalation | Planned |
| Object storage | Cloudflare R2 | Original uploaded documents | Planned |
| Relational storage | Cloudflare D1 | Metadata, chunks, conversation and ticket records | Planned |
| Vector search | Cloudflare Vectorize | Semantic retrieval across document embeddings | Planned |
| AI inference | Cloudflare Workers AI | Embeddings and grounded answer generation | Planned |

## Getting started

### Prerequisites

- Node.js 18 or later (Node 22 recommended).
- npm.

No API key, Cloudflare account, or external service is required to run the current demo.

### Installation

```bash
cd front-end
npm install
npm run dev
```

Open the local URL shown in your terminal, typically `http://localhost:5173`. The app opens on the knowledge base.

### Available commands

Run these from the `front-end` directory.

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm test` | Run the retrieval, content, and ticket tests |
| `npm run build` | Generate a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

For a frontend-only deployment, build the application and publish the contents of `dist/` to a static host. When the Cloudflare backend is ready, the React application can be served alongside the Worker API.

## Admin portal and sign-in

**The admin portal would normally be a separate portal.** In production, admins would use a separate application on its own URL (for example `admin.example.com`), with its own sign-in and authorization enforced by the backend. The customer-facing app would not link to it. In this repository, it lives in the same app behind the **Admin portal** button in the top navigation only for demo purposes, so the full flow can be inspected in one place.

**Demo sign-in accepts any credentials.** Enter any username (or email) and any password to open the admin portal. The admin tabs (**Manage documents** and **Ticket queue**) only appear inside the portal after signing in. The account menu has **Back to site** and **Log out**. The demo session is kept in `sessionStorage` and ends when the tab closes.

**Switching to a real backend.** Sign-in is implemented in `front-end/src/services/auth.js`. To send credentials to your own backend, start the app with:

```bash
VITE_ADMIN_AUTH=backend npm run dev
```

In backend mode, the app calls:

| Method | Endpoint | Request | Expected response |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ "email", "password" }` | `{ "token", "email", "name" }`, or `{ "message" }` with an error status |
| `POST` | `/api/auth/logout` | `Authorization: Bearer <token>` | Any |

Hiding admin pages in the frontend is not a security boundary. Every admin endpoint must check authorization on the server.

## URL routes

The app uses hash routes, so a reload keeps the current page and the browser Back and Forward buttons work. Routes are parsed and built in `services/router.js`.

| Route | Page |
| --- | --- |
| `#/kb` | Knowledge base (default) |
| `#/kb/:article` | An article. Seed articles use their file name, for example `#/kb/adding-cameras` |
| `#/kb/:article/:heading` | An article, scrolled to a section. Used by **Open in knowledge base** on citations |
| `#/assistant` | Assistant |
| `#/tickets` | My tickets |
| `#/admin/documents`, `#/admin/tickets` | Admin portal. Without a session, the sign-in window opens over the Knowledge base |

Unknown routes fall back to `#/kb`.

## Demo walkthrough

### 1. Read the knowledge base

1. The app opens on **Knowledge base**.
2. Search for "firmware", or select **Troubleshooting** from the article list.
3. Use **On this page** (on wide screens) or **Next** to move between sections and articles.

### 2. Question with a supported answer

1. Open **Assistant**.
2. Select **How long is video stored?**
3. SourceDesk returns passages from `recording-and-storage.md`.
4. Select a citation to inspect the original text and the section it came from, then select **Open in knowledge base** to read it in the article.

### 3. Question without a supported answer

1. Select **New conversation**.
2. Ask **Do you offer custom API integrations?**
3. SourceDesk says the documents do not contain enough information and creates a local ticket.
4. Select **View ticket** to open it.
5. Ask the same question again. SourceDesk links to the same open ticket instead of creating a second one.
6. Hover over the conversation in the list to rename or delete it.

### 4. Contact support directly

1. Select the **Support** button in the bottom-right corner.
2. Describe a problem and select **Send**.
3. The new ticket appears under **Your tickets** in the panel and in the **My tickets** tab.

### 5. Inspect the admin portal

1. Select **Admin portal** and sign in with any username and password.
2. Notice the portal shows only **Manage documents** and **Ticket queue**, with no Knowledge base, Assistant, or Support button.
3. Open **Ticket queue** and view the ticket from step 3. Its assistant conversation is shown in the details. Write a reply and select **Send**. The ticket moves to **Waiting on user**.
4. Open **Manage documents**. Drag a section by its header to reorder it, drag a document into another section, or rename a section with the pencil button.
5. Upload a Markdown or text file. In the review dialog, set its title and summary, choose **New section…**, name the section, and select **Publish**. Uploading a file with an existing name, such as an edited `adding-cameras.md`, offers **Replace existing**.
6. Open the account menu and select **Back to site**. The Knowledge base shows the new order and section. The Support button and **My tickets** tab show an unread reply from step 3. Open it, read the reply, and write back. Then ask the **Assistant** a question using terms from the new document.
7. Select **Admin portal** to return without signing in again. The ticket is **Open** again and flagged **New reply**. Answer it with **Send and resolve**.
8. Open the account menu and select **Log out**.

Text, Markdown, CSV, JSON, and HTML are parsed locally. PDF and DOCX uploads register metadata only and remain in **Needs processing** until backend parsing is implemented. The local uploader has a 5 MB per-file limit; browser storage capacity may limit total usable data.

## Knowledge base content

`front-end/content/knowledge-base/` holds 16 Markdown articles documenting **Lumen Cloud Cameras**, a fictional product. The articles are written as realistic source material for practicing RAG ingestion and retrieval:

- **Coverage:** getting started, camera models, installation, adding cameras, network requirements, live view, recording and storage, alerts, exporting video, users and permissions, firmware, troubleshooting, licensing, warranty, privacy, and support policy.
- **Self-contained paragraphs:** each paragraph names its subject, so a retrieved chunk makes sense on its own.
- **Consistent facts:** facts such as retention periods, model specifications, and support response times repeat with the same wording across articles, so retrieval never surfaces contradictions.
- **Mixed formats:** tables, numbered steps, callouts, and FAQ sections give different chunk shapes to test.
- **A deliberate gap:** no article mentions APIs or integrations, so "Do you offer custom API integrations?" is a reliable unanswered question.

Each article starts with frontmatter:

```markdown
---
title: Recording and storage
category: Using Lumen Command
summary: How long video is stored, how onboard storage and Cloud Backup work, ...
updated: Dec 21, 2026
order: 7
---
```

Articles are loaded at build time and seeded into the browser workspace. Edited articles refresh on reload, new files are added once, and articles an admin deletes stay deleted.

The `category` and `order` fields only build the starting structure. After that, the structure belongs to the admin outline: sections and their order are stored in the workspace, and a new file is placed in the section matching its `category`, or in **Unsorted** when it has none. Readers see Unsorted documents under "Other".

## Project structure

```text
SourceDesk/
├── README.md
└── front-end/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── content/
    │   └── knowledge-base/               # Lumen Cloud Cameras docs (16 Markdown articles with frontmatter)
    ├── src/
    │   ├── main.jsx                      # React application entry point
    │   ├── App.jsx                       # Workspace state, navigation, and orchestration
    │   ├── styles.css                    # Shared responsive styles
    │   ├── components/
    │   │   ├── TopNav.jsx                # Top navigation: user tabs, or admin tabs inside the portal
    │   │   ├── Library.jsx               # Knowledge base reader and the user's ticket list
    │   │   ├── Markdown.jsx              # Markdown rendering for articles
    │   │   ├── Chat.jsx                  # Assistant, citations, attachments
    │   │   ├── ConversationRail.jsx      # Collapsible recent-conversation list
    │   │   ├── SupportWidget.jsx         # Floating Support button and panel
    │   │   ├── Login.jsx                 # Admin sign-in window
    │   │   ├── Admin.jsx                 # Structure outline and ticket queue
    │   │   ├── UploadReview.jsx          # Title, section, and summary review before publishing
    │   │   ├── Drawer.jsx                # Document, source, and ticket details
    │   │   ├── TicketThread.jsx          # Ticket message thread and reply box, for users and support
    │   │   └── Icon.jsx                  # SVG icons
    │   └── services/
    │       ├── auth.js                   # Demo sign-in, or backend sign-in with VITE_ADMIN_AUTH=backend
    │       ├── demo.js                   # Browser persistence, retrieval, ticket ids and updates
    │       ├── knowledge.js              # Markdown parsing, passages, and headings
    │       ├── router.js                 # Hash routes: parse and build
    │       ├── sections.js               # Knowledge-base sections: build, sync, add, rename, move, replace
    │       └── seed.js                   # Loads content/knowledge-base into the workspace
    └── tests/
        ├── retrieval.test.js             # Retrieval, content, ticket, and scope tests
        ├── router.test.js                # Route parsing and building
        ├── sections.test.js              # Section structure and replacement tests
        └── tickets.test.js               # Ticket threads, statuses, unread state, migration, and duplicates
```

The separation between UI components and the demo service is intentional. As the Cloudflare API is implemented, migrate the service and state operations without having to redesign the interface.

## Backend API design

The following is a **proposed** REST contract for the Worker, not an already deployed API.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Admin sign-in (used by the app in backend mode) |
| `POST` | `/api/auth/logout` | Admin sign-out (used by the app in backend mode) |
| `POST` | `/api/documents` | Upload a document and begin ingestion |
| `GET` | `/api/documents` | List authorized documents and processing status |
| `GET` | `/api/documents/:id` | Get authorized document details |
| `DELETE` | `/api/documents/:id` | Remove a document, chunks, and vectors |
| `GET` | `/api/sections` | Get the ordered knowledge-base outline |
| `PUT` | `/api/sections` | Save the whole ordered outline (admin) |
| `POST` | `/api/chat` | Submit a question and return an answer or escalation |
| `GET` | `/api/conversations` | Retrieve the current user's conversations |
| `POST` | `/api/tickets` | Create a support request from the Support panel |
| `GET` | `/api/tickets` | List support tickets (admin), or the signed-in user's tickets |
| `GET` | `/api/tickets/:id/messages` | A ticket's message thread and status events |
| `POST` | `/api/tickets/:id/messages` | Add a message from the user or support. Support messages set Waiting on user; user messages set Open |
| `PATCH` | `/api/tickets/:id` | Change a ticket's `status` (resolve or reopen). Users may only resolve their own tickets |

Example request to `POST /api/chat`:

```json
{
  "conversationId": "conv-123",
  "question": "What is the refund policy?"
}
```

Example grounded response:

```json
{
  "outcome": "answered",
  "answer": "You may request a refund within 14 days of your initial purchase.",
  "sources": [
    {
      "doc": "kb-licensing-and-billing",
      "name": "licensing-and-billing.md",
      "part": 11,
      "excerpt": "You may request a refund within 14 days of your initial purchase. Contact Lumen support with your invoice number."
    }
  ]
}
```

Example escalation response:

```json
{
  "outcome": "unanswered",
  "answer": "I couldn't find sufficient information in the available documents.",
  "sources": [],
  "ticket": {
    "id": "SD-1001",
    "status": "Open"
  }
}
```

In production, the Worker should create and persist the ticket before returning its ID. The frontend should display the backend result rather than creating a second ticket. Authentication, authorization, ticket idempotency, request validation, and rate limits should be enforced by the backend.

## Testing

```bash
cd front-end
npm test
npm run build
```

The current suite covers:

- Retrieving the refund answer with a valid excerpt from `licensing-and-billing.md`.
- Returning no source when the documents do not cover a question.
- Finding an answer for each suggested question, plus password reset and offline-camera questions.
- Reading frontmatter and headings while keeping them out of excerpts.
- Checking that every article has a title, category, summary, and at least four sections.
- Continuing ticket ids from the highest existing id.
- Restricting conversation attachments to their associated conversation.
- Building sections from the seed articles, keeping admin moves through a sync, moving documents and sections, and validating section names.
- Ticket threads: support replies wait on the user, user replies reopen for support, send and resolve, user-resolved tickets, status events, unread state on both sides, and migrating older single-reply tickets.
- Matching a repeated question to its unresolved ticket.
- Parsing and building every URL route, including fallbacks for unknown routes.
- Replacing a document in place in the outline, and recording each source's heading.

Production integration tests, retrieval quality evaluation, and security tests are not implemented yet.

## Development roadmap

- [x] Build the responsive React assistant and admin interface.
- [x] Implement local document uploads and extractive citations.
- [x] Implement local support ticket creation and management.
- [x] Add a formatted knowledge base reader with Markdown articles.
- [x] Add top navigation, a conversation list, and a floating Support panel.
- [x] Add a detailed sample knowledge base for RAG experiments.
- [x] Add retrieval, content, and attachment-scope tests.
- [x] Add an admin structure outline and an upload review step.
- [ ] Move the admin portal into a separate application.
- [ ] Build the Cloudflare Worker API and D1 schema.
- [ ] Integrate R2 document storage and binary document parsing.
- [ ] Implement chunking, embeddings, and Vectorize retrieval.
- [ ] Integrate grounded generation and source validation with Workers AI.
- [ ] Implement server-side escalation, idempotency, and ticket persistence.
- [ ] Add authentication, admin authorization, and tenant/conversation isolation.
- [ ] Evaluate retrieval accuracy, citation correctness, abstention behavior, latency, and failure recovery.
- [ ] Deploy and document the complete end-to-end application.

## Current limitations

SourceDesk's current release is a frontend prototype. All data is stored locally in the browser, so it is not shared between users or devices. The admin portal is included in the user-facing app for demo purposes, and demo sign-in accepts any credentials. The admin role and per-conversation document scope are interface-level demo behavior, not security boundaries. Semantic search, LLM generation, server-side authentication, durable tickets, and production document ingestion remain planned. Use only non-sensitive sample files in the demo.

---

**Project focus:** Retrieval-Augmented Generation · Cloudflare Developer Platform · Full-stack engineering · Support automation
