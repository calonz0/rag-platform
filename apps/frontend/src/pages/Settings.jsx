import React from 'react';
import { Settings as SettingsIcon, Info } from 'lucide-react';

function Section({ title, children }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value, desc }) {
  return (
    <div className="flex items-start justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <span className="text-sm font-mono text-gray-600 bg-gray-100 px-2 py-0.5 rounded mt-0.5">{value}</span>
    </div>
  );
}

export default function Settings() {
  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Info size={16} className="text-brand-500" />
        <p className="text-sm text-gray-600">
          Settings are configured via environment variables. Edit <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">.env</code> and restart the backend to apply changes.
        </p>
      </div>

      <Section title="LLM Configuration">
        <Row label="Chat Model" value="qwen2.5:7b" desc="Set via LLM_MODEL env var" />
        <Row label="Embedding Model" value="nomic-embed-text" desc="Set via EMBEDDING_MODEL env var" />
        <Row label="Ollama Endpoint" value="http://localhost:11434" desc="Set via OLLAMA_URL env var" />
      </Section>

      <Section title="RAG Parameters">
        <Row label="Max Chunk Size" value="512 words" desc="Set via MAX_CHUNK_SIZE env var" />
        <Row label="Chunk Overlap" value="64 words" desc="Set via CHUNK_OVERLAP env var" />
        <Row label="Top-K Results" value="5 chunks" desc="Set via TOP_K_RESULTS env var" />
      </Section>

      <Section title="Storage">
        <Row label="Uploads Directory" value="storage/uploads" desc="Set via UPLOAD_DIR env var" />
        <Row label="Processed Directory" value="storage/processed" desc="Set via PROCESSED_DIR env var" />
        <Row label="Max File Size" value="100 MB" desc="Enforced by upload middleware" />
      </Section>

      <Section title="Supported File Types">
        <div className="grid grid-cols-3 gap-2">
          {['PDF', 'DOCX', 'XLSX', 'XLS', 'CSV', 'TXT'].map((t) => (
            <div key={t} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-sm text-gray-700">.{t.toLowerCase()}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Infrastructure">
        <Row label="Vector Database" value="Qdrant" desc="Local instance — no cloud" />
        <Row label="Metadata Store" value="PostgreSQL 16" desc="All metadata and chat history" />
        <Row label="Job Queue" value="Redis + BullMQ" desc="Async document ingestion" />
        <Row label="API Version" value="v1" desc="Versioned routes at /api/v1" />
      </Section>
    </div>
  );
}
