# 03 — API Contract

Base URL: `http://localhost:3001/api/v1`

## Health

### GET /health
Returns status of all services.

```json
{
  "status": "ok",
  "timestamp": "2026-05-06T10:00:00.000Z",
  "services": {
    "database": { "status": "ok", "time": "2026-05-06T10:00:00.000Z" },
    "qdrant":   { "status": "ok", "collections": 1 },
    "redis":    { "status": "ok", "ping": "PONG" },
    "ollama":   { "status": "ok", "models": ["qwen2.5:7b", "nomic-embed-text"] }
  }
}
```

## Documents

### POST /documents/upload
Upload a file. Multipart form-data with field `file`.

**Response 201:**
```json
{ "document": { "id": "uuid", "status": "queued", "original_name": "manual.pdf", ... } }
```

### GET /documents
List documents. Query: `?page=1&limit=20&status=indexed&fileType=pdf`

**Response 200:**
```json
{
  "documents": [...],
  "total": 42,
  "page": 1,
  "limit": 20
}
```

### GET /documents/:id
Get a single document.

### POST /documents/:id/reprocess
Re-index a document (deletes vectors + chunks, re-queues).

### PATCH /documents/:id/archive
Set status to `archived`.

### DELETE /documents/:id
Permanently delete file, vectors, chunks, and DB record.

## Chat

### POST /chat/sessions
Create a new session.

**Body:** `{ "mode": "general", "title": "optional" }`

**Response 201:**
```json
{ "session": { "id": "uuid", "mode": "general", "message_count": 0, ... } }
```

### GET /chat/sessions
List sessions. Query: `?page=1&limit=20`

### GET /chat/sessions/:id
Get session with all messages and sources.

**Response:**
```json
{
  "session": { "id": "...", "title": "...", "mode": "general" },
  "messages": [
    {
      "id": "...",
      "role": "user",
      "content": "What is the warranty period?",
      "created_at": "..."
    },
    {
      "id": "...",
      "role": "assistant",
      "content": "According to [Source 1], the warranty period is 2 years...",
      "model_name": "qwen2.5:7b",
      "retrieval_ms": 145,
      "generation_ms": 3200,
      "total_ms": 3345,
      "sources": [{ "filename": "warranty.pdf", "relevance_score": 0.91, ... }]
    }
  ]
}
```

### POST /chat/message
Send a message and get a RAG response.

**Body:**
```json
{
  "sessionId": "uuid",
  "question": "What are the warranty terms?",
  "mode": "warranty"
}
```

**Response:**
```json
{
  "messageId": "uuid",
  "answer": "According to [Source 1], the warranty period is...",
  "sources": [
    {
      "index": 1,
      "documentId": "uuid",
      "filename": "warranty_policy.pdf",
      "fileType": "pdf",
      "chunkIndex": 3,
      "chunkContent": "...excerpt...",
      "relevanceScore": 0.912
    }
  ],
  "timing": {
    "retrievalMs": 145,
    "generationMs": 3200,
    "totalMs": 3345
  },
  "model": "qwen2.5:7b"
}
```

## Admin

### GET /admin/status
Full system status including queue stats and config.
