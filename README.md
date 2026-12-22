# SourceDesk

**A document-grounded support assistant that answers with evidence and escalates when it cannot answer.**

SourceDesk is a support automation application designed to reduce repetitive support requests without sacrificing answer accuracy. Users ask questions about a shared knowledge base or attach their own documents, inspect the sources behind each response, and receive a support ticket when the available documentation does not provide sufficient evidence.

The project is being developed as a Cloudflare-native Retrieval-Augmented Generation (RAG) application. The current release is a working React frontend with a local retrieval and escalation demo.

## Table of contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo walkthrough](#demo-walkthrough)
- [Project structure](#project-structure)
- [Backend API design](#backend-api-design)
- [Testing](#testing)
- [Development roadmap](#development-roadmap)

## Features

### Support assistant

- Conversational interface with persistent conversation history.
- Shared knowledge base and conversation-specific document attachments.
- Document-grounded responses with clickable citations and original source passages.
- Automatic ticket creation when retrieval returns insufficient evidence.
- Ticket status displayed directly in the conversation.

### Admin portal

- Upload, inspect, search, and remove shared knowledge-base documents.
- Drag-and-drop document upload and indexing status visibility.
- View unanswered questions in a support ticket queue.
- Filter, resolve, and reopen support tickets.

The local demo supplies three sample documents so both flows can be explored immediately.

## Architecture

### Current implementation

The frontend is implemented with React and Vite. The demo service extracts text from supported files, searches for matching passages, and returns the original excerpts. The application creates a local ticket when no passage meets its matching threshold.

```mermaid
flowchart LR
    U[User] --> C[Chat interface]
    A[Admin] --> K[Knowledge base]
    A --> T[Ticket queue]
    C --> S[Demo service]
    K --> S
    S --> L[(Browser local storage)]
    S --> R{Matching passages?}
    R -->|Yes| E[Cited excerpts]
    R -->|No| Q[Create local ticket]
    E --> C
    Q --> T
    Q --> C
```

This approach allows the frontend and its success and failure states to be tested independently of the backend infrastructure. It is keyword-based extractive retrieval, not vector search or LLM-generated RAG.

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

1. An authorized admin uploads a document through the knowledge-base interface.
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
| Frontend | React | Chat, document administration, tickets | Implemented |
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

From the extracted project directory:

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal, typically `http://localhost:5173`.

### Available commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm test` | Run the retrieval and document-scope tests |
| `npm run build` | Generate a production build in `dist/` |
| `npm run preview` | Serve the production build locally |

For a frontend-only deployment, build the application and publish the contents of `dist/` to a static host. When the Cloudflare backend is ready, the React application can be served alongside the Worker API.

## Demo walkthrough

### 1. Question with a supported answer

1. Open **Ask assistant**.
2. Select **What is the refund policy?**
3. SourceDesk retrieves a passage from `Billing & Plans.md`.
4. Click the numbered citation or the source document to inspect the original text.

### 2. Question without a supported answer

1. Start a new conversation.
2. Ask **Do you offer custom API integrations?**
3. SourceDesk indicates that the documents do not contain enough information and creates a local ticket.
4. Open the ticket or navigate to **Support tickets** to review and resolve it.

### 3. Add knowledge to the system

1. Open **Admin portal → Knowledge base**.
2. Upload a Markdown or text file containing relevant information.
3. Confirm it appears as **Indexed**.
4. Return to the assistant and ask a question using terms contained in the new document.

Text, Markdown, CSV, JSON, and HTML are parsed locally. PDF and DOCX uploads register metadata only and remain in **Needs processing** until backend parsing is implemented. The local uploader has a 5 MB per-file limit; browser storage capacity may limit total usable data.

## Project structure

```text
sourcedesk-react/
├── index.html
├── package.json
├── vite.config.js
├── README.md
├── src/
│   ├── main.jsx                     # React application entry point
│   ├── App.jsx                      # Workspace state and orchestration
│   ├── styles.css                   # Shared responsive styles
│   ├── components/
│   │   ├── Sidebar.jsx               # Navigation and conversation history
│   │   ├── Chat.jsx                  # Chat, sources, attachments
│   │   ├── Admin.jsx                 # Knowledge base and ticket management
│   │   ├── Drawer.jsx                # Document, source and ticket details
│   │   └── Icon.jsx                  # SVG icons
│   └── services/
│       ├── demo.js                   # Browser persistence and retrieval
│       └── seed.js                   # Example knowledge-base documents
└── tests/
    └── retrieval.test.js             # Retrieval, failure and scope tests
```

The separation between UI components and the demo service is intentional. As the Cloudflare API is implemented, migrate the service and state operations without having to redesign the interface.

## Backend API design

The following is a **proposed** REST contract for the Worker, not an already deployed API.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/documents` | Upload a document and begin ingestion |
| `GET` | `/api/documents` | List authorized documents and processing status |
| `GET` | `/api/documents/:id` | Get authorized document details |
| `DELETE` | `/api/documents/:id` | Remove a document, chunks, and vectors |
| `POST` | `/api/chat` | Submit a question and return an answer or escalation |
| `GET` | `/api/conversations` | Retrieve the current user's conversations |
| `GET` | `/api/tickets` | List support tickets (admin) |
| `PATCH` | `/api/tickets/:id` | Update ticket status (admin) |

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
      "doc": "doc-123",
      "name": "Billing & Plans.md",
      "part": 2,
      "excerpt": "You may request a refund within 14 days of your initial purchase."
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
npm test
npm run build
```

The current suite covers:

- Retrieving an existing answer with a valid document excerpt.
- Returning no source when the documents do not cover a question.
- Restricting conversation attachments to their associated conversation in the local demo.

The frontend export passed all three tests and the Vite production build. Production integration tests, retrieval quality evaluation, and security tests are not implemented yet.

## Development roadmap

- [x] Build responsive React chatbot and administrative interface.
- [x] Implement local document uploads and extractive citations.
- [x] Implement local support ticket creation and management.
- [x] Add basic retrieval and attachment-scope tests.
- [ ] Build the Cloudflare Worker API and D1 schema.
- [ ] Integrate R2 document storage and binary document parsing.
- [ ] Implement chunking, embeddings, and Vectorize retrieval.
- [ ] Integrate grounded generation and source validation with Workers AI.
- [ ] Implement server-side escalation, idempotency, and ticket persistence.
- [ ] Add authentication, admin authorization, and tenant/conversation isolation.
- [ ] Evaluate retrieval accuracy, citation correctness, abstention behavior, latency, and failure recovery.
- [ ] Deploy and document the complete end-to-end application.

## Current limitations

SourceDesk's current release is a frontend prototype. All data is stored locally in the browser, so it is not shared between users or devices. The admin role and per-conversation document scope are interface-level demo behavior, not security boundaries. Semantic search, LLM generation, server-side authentication, durable tickets, and production document ingestion remain planned. Use only non-sensitive sample files in the demo.

---

**Project focus:** Retrieval-Augmented Generation · Cloudflare Developer Platform · Full-stack engineering · Support automation
