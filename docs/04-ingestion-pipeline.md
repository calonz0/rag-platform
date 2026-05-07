# 04 — Ingestion Pipeline

## Pipeline Stages

```
File Upload
    │
    ▼
Store raw file in storage/uploads/
    │
    ▼
Create PostgreSQL record (status: "uploaded")
    │
    ▼
Enqueue BullMQ job (status: "queued")
    │
    ▼ (async — BullMQ worker)
Parse file (status: "processing" → "parsed")
    │   PDF: pdf-parse
    │   DOCX: mammoth
    │   XLSX/XLS: SheetJS
    │   CSV: csv-parse
    │   TXT: fs.readFileSync
    ▼
Chunk text (status: "chunked")
    │   Split by word count (MAX_CHUNK_SIZE)
    │   Overlap (CHUNK_OVERLAP)
    ▼
Generate embeddings (status: "embedded")
    │   POST /api/embeddings to Ollama
    │   Model: nomic-embed-text (768 dimensions)
    ▼
Upsert to Qdrant (status: "indexed")
    │   Each point: vector + payload {document_id, chunk_index, content, filename}
    ▼
Save chunks to PostgreSQL
    │   document_chunks table with vector_id reference
    ▼
Update document status → "indexed", chunk_count = N
```

## Document Status States

| Status | Meaning |
|--------|---------|
| `uploaded` | File saved to disk, DB record created |
| `queued` | BullMQ job enqueued |
| `processing` | Worker has started |
| `parsed` | Text extracted from file |
| `chunked` | Text split into chunks |
| `embedded` | Embeddings generated for all chunks |
| `indexed` | Vectors in Qdrant, chunks in Postgres |
| `failed` | Error at any stage (error_message set) |
| `archived` | Manually archived, still in DB |

## Chunking Strategy

Simple word-count chunking with overlap:

- `MAX_CHUNK_SIZE = 512` words (~2048 tokens, well within nomic-embed-text limit)
- `CHUNK_OVERLAP = 64` words (preserves context across chunk boundaries)
- Empty chunks are discarded

## Error Handling

- Failed jobs are retried 3 times with exponential backoff (5s, 10s, 20s)
- After 3 failures, document status → `failed` with `error_message`
- Reprocess endpoint resets status and re-queues
