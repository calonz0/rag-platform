# System Context

## What This System Is

A **local-first Retrieval-Augmented Generation (RAG)** knowledge assistant for an electronics retail company. It allows employees to query company documents using natural language, with answers grounded exclusively in uploaded documents.

## What This System Is NOT

- Not a fine-tuned model — documents are not used for training
- Not a cloud-dependent system — zero external API calls
- Not a general-purpose chatbot — answers come only from indexed documents

## Hardware Target

- GPU: NVIDIA RTX/GTX 5070 — 16 GB VRAM
- CPU: AMD Ryzen 5
- RAM: 100 GB DDR5

The model `qwen2.5:7b` uses approximately 5–6 GB VRAM at 4-bit quantization, leaving headroom for the embedding model and OS.

## Design Principles

1. **Local-first**: All inference runs on-premise. No API keys required.
2. **Source-grounded**: The LLM is instructed never to answer outside the retrieved context.
3. **Transparent performance**: Every response includes `retrieval_ms`, `generation_ms`, and `total_ms` so users can evaluate local inference speed honestly.
4. **Persistent history**: All chat sessions, messages, and sources are stored in PostgreSQL.
5. **Scalable ingestion**: Document processing is asynchronous (BullMQ + Redis) so the API stays responsive during large uploads.

## Data Flow

```
Upload → Store File → Queue Job → Worker picks up →
Parse → Chunk → Embed (Ollama) → Upsert Qdrant →
Store chunks in Postgres → Mark "indexed"

Query → Embed question → Search Qdrant → Retrieve top-K →
Build prompt with context → LLM (Ollama) → Return answer + sources + timing
```

## Security Notes

- This is an internal-only system, not exposed to the public internet.
- No authentication is implemented in v1.0 — add an auth middleware before exposing externally.
- Documents are stored on the local filesystem, not a cloud storage bucket.
