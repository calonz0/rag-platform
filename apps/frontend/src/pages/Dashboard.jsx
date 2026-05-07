import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { FileText, MessageSquare, Database, Zap, ArrowRight } from 'lucide-react';
import { documentsApi } from '../api/documents';
import { chatApi } from '../api/chat';
import { adminApi } from '../api/admin';
import LoadingSpinner from '../components/common/LoadingSpinner';

function StatCard({ icon: Icon, label, value, sub, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4 hover:border-brand-300 hover:shadow-sm transition-all text-left w-full"
    >
      <div className={`p-2.5 rounded-lg ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="flex-1">
        <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
      <ArrowRight size={14} className="text-gray-300 mt-1" />
    </button>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const { data: docsData } = useQuery({ queryKey: ['documents'], queryFn: () => documentsApi.list({ limit: 1 }) });
  const { data: sessData } = useQuery({ queryKey: ['sessions'], queryFn: () => chatApi.getSessions({ limit: 1 }) });
  const { data: status }   = useQuery({ queryKey: ['admin-status'], queryFn: adminApi.getStatus });

  const indexed = docsData?.documents?.filter
    ? undefined
    : undefined;

  const queueInfo = status?.queue;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Knowledge Assistant Overview</h2>
        <p className="text-sm text-gray-500 mt-1">Electronics retail internal AI system — local-first RAG</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FileText} label="Total Documents" color="bg-blue-500"
          value={docsData?.total}
          sub="uploaded & indexed"
          onClick={() => nav('/documents')}
        />
        <StatCard
          icon={MessageSquare} label="Chat Sessions" color="bg-purple-500"
          value={sessData?.total}
          sub="all time"
          onClick={() => nav('/sessions')}
        />
        <StatCard
          icon={Database} label="Queued Jobs" color="bg-orange-500"
          value={queueInfo?.waiting ?? '—'}
          sub={`${queueInfo?.active ?? 0} active · ${queueInfo?.failed ?? 0} failed`}
          onClick={() => nav('/admin')}
        />
        <StatCard
          icon={Zap} label="LLM Model" color="bg-green-500"
          value={status?.config?.llmModel?.split(':')[0] ?? '—'}
          sub={status?.config?.llmModel ?? 'Not configured'}
          onClick={() => nav('/admin')}
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-xl p-5 text-white">
          <h3 className="font-semibold mb-1">Start a Chat</h3>
          <p className="text-sm text-blue-200 mb-4">Ask questions about your company's documents.</p>
          <button
            onClick={() => nav('/chat')}
            className="bg-white text-brand-700 text-sm font-semibold px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Open Chat →
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="font-semibold text-gray-800 mb-1">Upload Documents</h3>
          <p className="text-sm text-gray-500 mb-4">Add PDFs, DOCX, XLSX, CSV, or TXT files to the knowledge base.</p>
          <button
            onClick={() => nav('/documents')}
            className="bg-gray-900 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Upload Files →
          </button>
        </div>
      </div>

      {/* System status summary */}
      {status && (
        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Service Health</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'API',       data: status.api      },
              { label: 'Database',  data: status.database },
              { label: 'Qdrant',    data: status.qdrant   },
              { label: 'Redis',     data: status.redis    },
              { label: 'Ollama',    data: status.ollama   },
            ].map(({ label, data }) => (
              <div key={label} className="text-center">
                <div className={`w-2.5 h-2.5 rounded-full mx-auto mb-1 ${data?.status === 'ok' ? 'bg-green-400' : 'bg-red-400'}`} />
                <p className="text-xs text-gray-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
