# 01 — Project Overview

## Goal

Build an internal AI knowledge assistant for an electronics retail company that:

1. Ingests company documents (PDF, DOCX, XLSX, CSV, TXT)
2. Indexes them locally using vector embeddings
3. Allows employees to ask natural language questions
4. Returns answers grounded in the company's own documents with source citations

## Why RAG?

RAG (Retrieval-Augmented Generation) allows a general-purpose LLM to answer questions about specific proprietary documents without retraining. The process is:

1. Embed the question
2. Find the most relevant document chunks
3. Inject those chunks into the LLM prompt
4. Return the answer (grounded in context)

The LLM itself never "knows" the documents — it only sees them in the prompt window.

## Business Value

| Problem | Solution |
|---------|----------|
| Employees can't quickly find info in PDFs | Ask in natural language |
| Manual inconsistency in customer service | Consistent answers from official docs |
| Knowledge locked in Excel files | Queryable knowledge base |
| Expensive cloud AI bills | Runs 100% on local hardware |

## Constraints

- **No cloud APIs** — all inference is local
- **No model training** — documents feed the prompt, not training
- **Single server** — optimized for one RTX 5070 + Ryzen 5 machine
- **Internal only** — no public exposure in v1
