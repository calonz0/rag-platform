# 05 — RAG Design

## Query Pipeline

```
User question
    │
    ▼
Embed question (nomic-embed-text via Ollama)
    │
    ▼
Cosine similarity search in Qdrant (TOP_K_RESULTS = 5)
    │
    ▼
Retrieved chunks: [{score, content, filename, chunk_index, document_id}]
    │
    ▼
Build prompt (system + context + question)
    │
    ▼
Generate answer (qwen2.5:7b via Ollama)
    │
    ▼
Return: {answer, sources[], timing{retrieval_ms, generation_ms, total_ms}}
```

## Prompt Structure

```
{mode system prompt}

CRITICAL RULES:
1. Answer ONLY from the RETRIEVED CONTEXT below.
2. If not found, say "I don't have information about that in the current knowledge base."
3. NEVER invent facts not present in context.
4. Cite sources using (Source N).
5. Be concise and professional.

RETRIEVED CONTEXT:
[Source 1: product_manual.pdf]
{chunk content}

---

[Source 2: warranty_policy.docx]
{chunk content}

QUESTION: {user question}

ANSWER:
```

## Chat Modes & System Prompts

Each mode customises the system instruction while keeping the same grounding rules.

| Mode | System persona |
|------|---------------|
| `general` | General internal assistant |
| `customer_service` | Customer inquiry specialist |
| `technical_support` | Technical troubleshooting expert |
| `sales` | Product recommendations assistant |
| `warranty` | Warranty & returns specialist |
| `compatibility` | Product compatibility expert |

## Timing Instrumentation

All timing is measured with `Date.now()` in milliseconds:

- `retrieval_ms` — embedding query + Qdrant search
- `generation_ms` — Ollama LLM generation only
- `total_ms` — total wall-clock time from first byte to response

These are stored in the `chat_messages` table and returned in every API response, and displayed in the UI so users can honestly evaluate local model performance.

## Answer Validation

A simple heuristic checks if the answer contains "not found" phrases to flag responses where the model admitted ignorance. This populates `hasAnswer` in the internal result and could be used to surface a warning in the UI.
