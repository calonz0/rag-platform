# RAG Knowledge Assistant

A professional, **local-first Retrieval-Augmented Generation (RAG)** platform for electronics retail companies. Employees can upload company documents (PDF, DOCX, XLSX, CSV, TXT) and ask questions through a chat interface. The system answers **only from indexed documents** and shows sources.

**No cloud APIs. No external AI services. Runs entirely on your server.**

---

## Architecture at a Glance

```
Frontend (React/Vite)  ←→  Backend API (Node/Express)
                                 ├── PostgreSQL  (metadata, chat, sources)
                                 ├── Qdrant      (vector embeddings)
                                 ├── Redis       (ingestion job queue)
                                 └── Ollama      (LLM + embeddings, host-native)
```

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | For local dev |
| Docker & Compose | v2+ | For Postgres, Qdrant, Redis |
| Ollama | latest | Runs on host, NOT in Docker |

**GPU**: RTX/GTX 5070 16 GB VRAM — qwen2.5:7b fits comfortably.

---

## Quick Start

### Step 1 — Clone & copy env files

```bash
git clone <repo-url>
cd rag-platform

cp apps/backend/.env.example  apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env
```

### Step 2 — Install dependencies

```bash
# Backend
cd apps/backend && npm install && cd ../..

# Frontend
cd apps/frontend && npm install && cd ../..
```

### Step 3 — Start Docker services

```bash
docker compose up -d postgres qdrant redis

# Verify they're healthy
docker compose ps
```

### Step 4 — Start Ollama (on host, not Docker)

```bash
# Install from https://ollama.ai, then:
ollama serve     # starts API at http://localhost:11434
```

### Step 5 — Pull required Ollama models

```bash
ollama pull nomic-embed-text   # embedding model (~270 MB)
ollama pull qwen2.5:7b         # chat model (~4.7 GB)

# Verify
ollama list
```

### Step 6 — Run database migrations

```bash
cd apps/backend
node scripts/migrate.js
```

### Step 7 — Start backend

```bash
cd apps/backend
npm run dev
# API running at http://localhost:3001
```

### Step 8 — Start frontend

```bash
cd apps/frontend
npm run dev
# UI running at http://localhost:5173
```

---

## Testing the MVP

### Upload a test document

```bash
curl -X POST http://localhost:3001/api/v1/documents/upload \
  -F "file=@/path/to/your/manual.pdf"
```

### Check ingestion status

```bash
curl http://localhost:3001/api/v1/documents
# Wait until status = "indexed"
```

### Create a chat session

```bash
curl -X POST http://localhost:3001/api/v1/chat/sessions \
  -H "Content-Type: application/json" \
  -d '{"mode":"general","title":"First test"}'
# Copy the session id from the response
```

### Ask the first RAG question

```bash
curl -X POST http://localhost:3001/api/v1/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "<SESSION_ID_FROM_ABOVE>",
    "question": "What are the warranty terms for this product?",
    "mode": "warranty"
  }'
```

Response includes `answer`, `sources`, and `timing` (retrieval_ms, generation_ms, total_ms).

---

## Docker Compose (full stack)

```bash
# Starts everything except Ollama (which must run on host)
docker compose up -d

# Check all logs
docker compose logs -f backend
```

> The backend container reaches Ollama via `host.docker.internal:11434` on Mac/Windows, and via host network on Linux. Configurable via `OLLAMA_URL` env var.

---

## Environment Variables

See `apps/backend/.env.example` for the full list. Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `LLM_MODEL` | `qwen2.5:7b` | Ollama chat model |
| `EMBEDDING_MODEL` | `nomic-embed-text` | Ollama embedding model |
| `TOP_K_RESULTS` | `5` | Chunks retrieved per query |
| `MAX_CHUNK_SIZE` | `512` | Words per chunk |
| `CHUNK_OVERLAP` | `64` | Overlap between chunks |

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | All service health |
| POST | `/api/v1/documents/upload` | Upload a document |
| GET | `/api/v1/documents` | List documents |
| GET | `/api/v1/documents/:id` | Get document |
| POST | `/api/v1/documents/:id/reprocess` | Re-index document |
| PATCH | `/api/v1/documents/:id/archive` | Archive document |
| DELETE | `/api/v1/documents/:id` | Delete document |
| POST | `/api/v1/chat/sessions` | Create session |
| GET | `/api/v1/chat/sessions` | List sessions |
| GET | `/api/v1/chat/sessions/:id` | Get session + messages |
| POST | `/api/v1/chat/message` | Send message (RAG) |
| GET | `/api/v1/admin/status` | System status + queue |

---

## Chat Modes

| Mode | Use case |
|------|----------|
| `general` | General company knowledge |
| `customer_service` | Customer inquiries |
| `technical_support` | Technical troubleshooting |
| `sales` | Product recommendations |
| `warranty` | Warranty & returns |
| `compatibility` | Product compatibility |

---

## Project Structure

```
rag-platform/
├── apps/
│   ├── backend/           Node.js + Express API
│   │   ├── src/
│   │   │   ├── api/v1/         Versioned route handlers
│   │   │   ├── modules/        Business logic (chat, rag, documents, ingestion)
│   │   │   ├── infrastructure/ DB, Qdrant, Redis, storage clients
│   │   │   └── utils/          Logger, chunker, timing
│   │   └── scripts/        DB migrations
│   └── frontend/          React + Vite + Tailwind
│       └── src/
│           ├── pages/      Dashboard, Documents, Chat, Sessions, Admin, Settings
│           ├── components/ Layout, chat, documents, admin UI components
│           ├── api/        API client wrappers
│           └── config/     API endpoint config
├── packages/
│   └── shared-types/      TypeScript type definitions
├── docs/                  Architecture & design docs
├── scripts/               Setup & utility scripts
├── storage/
│   ├── uploads/           Raw uploaded files
│   └── processed/         Processed artifacts
└── docker-compose.yml
```

---

## Docs

- [01 — Project Overview](docs/01-project-overview.md)
- [02 — Architecture](docs/02-architecture.md)
- [03 — API Contract](docs/03-api-contract.md)
- [04 — Ingestion Pipeline](docs/04-ingestion-pipeline.md)
- [05 — RAG Design](docs/05-rag-design.md)
- [06 — Frontend Design](docs/06-frontend-design.md)
- [07 — Deployment Guide](docs/07-deployment-guide.md)
- [08 — Versioning Strategy](docs/08-versioning-strategy.md)
- [09 — Demo Script](docs/09-demo-script.md)
