# 06 — Frontend Design

## Pages

| Page | Route | Purpose |
|------|-------|---------|
| Dashboard | `/dashboard` | Overview stats, quick actions, health summary |
| Documents | `/documents` | Upload dropzone + document table |
| Chat | `/chat/:sessionId` | Main RAG chat interface |
| Sessions | `/sessions` | Browse and manage all sessions |
| Admin | `/admin` | Live service status and queue stats |
| Settings | `/settings` | Configuration reference |

## Chat Page Layout

```
┌────────────┬─────────────────────────────┬──────────────┐
│ Session    │ Mode selector  [General ▾]  │  Sources     │
│ Sidebar    ├─────────────────────────────┤  Panel       │
│            │                             │              │
│ [+ New]    │   [User message bubble]     │ [Source 1]   │
│            │                             │  filename    │
│ Session 1  │   [AI message bubble]       │  score: 91%  │
│ Session 2  │   ── timing display ──      │  [excerpt]   │
│ Session 3  │   retrieval: 145ms          │              │
│            │   generation: 3200ms        │ [Source 2]   │
│            │   total: 3345ms             │  filename    │
│            │   model: qwen2.5:7b         │  ...         │
│            │                             │              │
│            ├─────────────────────────────┤              │
│            │ [textarea input]  [Send ▶]  │              │
└────────────┴─────────────────────────────┴──────────────┘
```

## Key UI Decisions

### Timing always visible
Timing metrics are shown for every AI response — never hidden. Users need to see if local inference is acceptable for their workflow.

### Source panel is collapsible
The source panel can be toggled to give more space to the chat. Clicking any AI message selects it and shows its sources.

### Auto-refresh on documents
The Documents page polls every 5 seconds while any document is in a processing state, so users can see the status progress in real-time without manual refresh.

### Chat mode in toolbar
The chat mode selector is visible in the chat toolbar, not buried in settings. Users switch modes contextually (e.g., switch to "Warranty & Returns" when a customer asks about a return).

## State Management

- **React Query** — all server state (documents, sessions, messages)
- **Local state** — UI state (selected message, source panel open, input text)
- No global store needed at this scale

## Error Handling

- Network errors show a toast-style inline error in the relevant component
- Upload failures show per-file error status in the dropzone
- Chat errors show an inline error message in the chat thread
