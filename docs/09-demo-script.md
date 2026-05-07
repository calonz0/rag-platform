# 09 — Demo Script

A step-by-step walkthrough for demonstrating the RAG platform to stakeholders.

---

## 1. Show System Status (Admin Page)

1. Open http://localhost:5173
2. Navigate to **System** in the sidebar
3. Show all green indicators: API, PostgreSQL, Qdrant, Redis, Ollama
4. Point out the active LLM and embedding models
5. Show the ingestion queue stats (all zeros at start)

**Key talking point**: "This entire system runs on our local server — no data leaves the building."

---

## 2. Upload a Document (Documents Page)

1. Navigate to **Documents**
2. Drag a company PDF into the upload dropzone (e.g., a product warranty policy)
3. Watch the upload progress bar
4. Observe the status badge cycle: `uploaded → queued → processing → chunked → embedded → indexed`
5. Note the chunk count when indexing completes

**Key talking point**: "The system breaks documents into searchable pieces and understands the meaning of each piece, not just keywords."

---

## 3. Chat with the Document (Chat Page)

1. Navigate to **Chat**
2. Click **New Chat**
3. Select mode: **Warranty & Returns**
4. Ask: *"What is the standard warranty period for televisions?"*
5. Watch the typing indicator while the local LLM generates
6. When the response appears, highlight:
   - The answer (grounded in the document)
   - The timing display: `retrieval: Xms · generation: Xms · total: Xms`
   - Click the response to show sources in the right panel
7. Expand a source to show the exact excerpt used

**Key talking point**: "The AI only answers from what's in our documents. Watch — I'll ask something we haven't uploaded."

---

## 4. Show Knowledge Boundaries

Ask: *"What is the price of the Sony X90K in the US market?"*

The response should say it doesn't have that information. 

**Key talking point**: "The system won't make up answers. It tells employees when information isn't available, preventing misinformation."

---

## 5. Upload Multiple File Types

1. Upload an Excel price list (.xlsx)
2. Upload a CSV returns log (.csv)
3. Upload a DOCX technical manual

Wait for indexing, then ask questions that span multiple documents.

---

## 6. Session Persistence

1. Navigate to **Sessions**
2. Show the session list with auto-generated titles
3. Click a past session to review the full conversation history
4. Demonstrate that all timing metrics are preserved

---

## 7. Performance Transparency

Return to any response and read the timing:

- **Retrieval < 500ms** — Qdrant vector search is fast
- **Generation varies** — depends on question complexity and model
- **Explain honestly**: "First token latency with qwen2.5:7b on this GPU is typically 2–6 seconds. For a local system processing proprietary data, this is a good tradeoff."
