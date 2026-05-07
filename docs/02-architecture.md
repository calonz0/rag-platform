# 02 — Architecture

## Component Map

```
┌─────────────────────────────────────────────────────────────┐
│  Browser                                                     │
│  React + Vite (port 5173)                                   │
│  ├── Dashboard / Documents / Chat / Sessions / Admin        │
│  └── Calls only /api/v1/* — never Qdrant or Ollama directly│
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP
┌────────────────────▼────────────────────────────────────────┐
│  Backend API — Node.js + Express (port 3001)                │
│  /api/v1/health   /documents   /chat   /admin               │
│  ├── Document Service → Parser → Chunker                    │
│  ├── Ingestion Queue (BullMQ) → Worker                      │
│  ├── RAG Service → Retriever → Prompt Builder → LLM Client │
│  └── Chat Service → Chat Repository                         │
└─────┬──────────────┬────────────┬───────────────┬───────────┘
      │              │            │               │
   PostgreSQL     Qdrant       Redis          Ollama
   (port 5432)  (port 6333)  (port 6379)   (port 11434)
   Metadata      Vectors      Job queue     LLM + Embed
   Chat history  Similarity   Async work    Local GPU
```

## Monorepo Structure

```
apps/backend     — Express API + all server logic
apps/frontend    — React SPA
packages/shared-types — TypeScript type definitions
storage/uploads  — Raw uploaded files (git-ignored)
storage/processed — Processed outputs (git-ignored)
docs/            — Architecture docs
scripts/         — Setup and utility scripts
```

## Key Design Decisions

### Why BullMQ for ingestion?
Document parsing (especially PDF/DOCX) and embedding generation can take 10–60 seconds per file. Running this synchronously in the upload request would time out browsers. BullMQ decouples upload from processing — the API returns immediately after enqueuing.

### Why Qdrant?
Qdrant is purpose-built for vector similarity search, runs entirely locally as a Docker container, has an excellent REST API, and scales to millions of vectors on modest hardware.

### Why Ollama runs on the host (not Docker)?
Ollama needs direct GPU access. Docker GPU passthrough requires NVIDIA Container Toolkit and complex configuration that varies by host OS. Running Ollama natively on the host is simpler and more reliable. The backend connects to it via `http://host.docker.internal:11434` (configurable).

### Why PostgreSQL for metadata?
All document metadata, chunk references, chat sessions, messages, and message sources are relational data. PostgreSQL handles this perfectly and simplifies joins (e.g., joining messages with their sources).
