import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Database, Server, Cpu, Radio, Layers, RefreshCw,
  CheckCircle, XCircle, Clock,
} from 'lucide-react';
import { adminApi } from '../api/admin';
import StatusCard from '../components/admin/StatusCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

function QueueStats({ queue }) {
  if (!queue) return null;
  const items = [
    { label: 'Waiting',   value: queue.waiting,   color: 'text-blue-600'  },
    { label: 'Active',    value: queue.active,     color: 'text-green-600' },
    { label: 'Completed', value: queue.completed,  color: 'text-gray-600'  },
    { label: 'Failed',    value: queue.failed,     color: 'text-red-600'   },
    { label: 'Delayed',   value: queue.delayed,    color: 'text-yellow-600'},
  ];
  return (
    <div className="grid grid-cols-5 gap-3">
      {items.map(({ label, value, color }) => (
        <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
          <p className={`text-2xl font-bold ${color}`}>{value ?? '—'}</p>
          <p className="text-xs text-gray-500 mt-1">{label}</p>
        </div>
      ))}
    </div>
  );
}

function ConfigRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-mono text-gray-800 bg-gray-100 px-2 py-0.5 rounded">{value}</span>
    </div>
  );
}

export default function Admin() {
  const { data, isLoading, refetch, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ['admin-status'],
    queryFn: adminApi.getStatus,
    refetchInterval: 15_000,
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-800">System Status</h2>
          {dataUpdatedAt > 0 && (
            <p className="text-xs text-gray-400 mt-0.5">
              Last checked: {new Date(dataUpdatedAt).toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center pt-12"><LoadingSpinner /></div>
      ) : (
        <>
          {/* Service cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatusCard title="API Server"  data={data?.api}      icon={Server}   />
            <StatusCard title="PostgreSQL"  data={data?.database} icon={Database} />
            <StatusCard title="Qdrant"      data={data?.qdrant}   icon={Layers}   />
            <StatusCard title="Redis"       data={data?.redis}    icon={Radio}    />
            <StatusCard title="Ollama LLM"  data={data?.ollama}   icon={Cpu}      />
          </div>

          {/* Ingestion queue */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-4">Ingestion Queue</h3>
            <QueueStats queue={data?.queue} />
          </div>

          {/* Config */}
          {data?.config && (
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Active Configuration</h3>
              <div>
                <ConfigRow label="LLM Model"          value={data.config.llmModel} />
                <ConfigRow label="Embedding Model"    value={data.config.embeddingModel} />
                <ConfigRow label="Qdrant Collection"  value={data.config.qdrantCollection} />
                <ConfigRow label="Top-K Results"      value={data.config.topKResults} />
                <ConfigRow label="Max Chunk Size"     value={`${data.config.maxChunkSize} words`} />
                <ConfigRow label="Chunk Overlap"      value={`${data.config.chunkOverlap} words`} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
