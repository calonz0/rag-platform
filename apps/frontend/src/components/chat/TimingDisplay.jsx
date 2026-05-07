import React from 'react';
import { Clock } from 'lucide-react';

function Ms({ label, value, color }) {
  return (
    <div className="text-center">
      <p className={`text-xs font-mono font-semibold ${color}`}>{value}ms</p>
      <p className="text-gray-400 text-xs mt-0.5">{label}</p>
    </div>
  );
}

export default function TimingDisplay({ timing, model }) {
  if (!timing) return null;
  return (
    <div className="flex items-center gap-4 px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg mt-2">
      <Clock size={12} className="text-gray-400 shrink-0" />
      <Ms label="Retrieval" value={timing.retrievalMs} color="text-blue-600" />
      <div className="w-px h-6 bg-gray-200" />
      <Ms label="Generation" value={timing.generationMs} color="text-orange-600" />
      <div className="w-px h-6 bg-gray-200" />
      <Ms label="Total" value={timing.totalMs} color="text-gray-700" />
      {model && (
        <>
          <div className="w-px h-6 bg-gray-200" />
          <p className="text-xs text-gray-400 font-mono truncate max-w-28">{model}</p>
        </>
      )}
    </div>
  );
}
