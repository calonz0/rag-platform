import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

function SourceItem({ source }) {
  const [open, setOpen] = useState(false);
  const score = (source.relevanceScore * 100).toFixed(1);
  const barW = Math.round(source.relevanceScore * 100);

  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-2 p-3 text-left hover:bg-gray-50 transition-colors"
      >
        <FileText size={13} className="text-brand-500 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-gray-700 truncate">
            [{source.index}] {source.filename}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 rounded-full" style={{ width: `${barW}%` }} />
            </div>
            <span className="text-xs text-gray-400 shrink-0">{score}%</span>
          </div>
        </div>
        {open ? <ChevronDown size={12} className="text-gray-400 mt-1 shrink-0" /> : <ChevronRight size={12} className="text-gray-400 mt-1 shrink-0" />}
      </button>
      {open && (
        <div className="px-3 pb-3 bg-gray-50 border-t border-gray-100">
          <p className="text-xs text-gray-600 leading-relaxed line-clamp-6">{source.chunkContent}</p>
          <p className="text-xs text-gray-400 mt-1.5">Chunk #{source.chunkIndex} · {source.fileType?.toUpperCase()}</p>
        </div>
      )}
    </div>
  );
}

export default function SourcePanel({ sources }) {
  if (!sources || sources.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-xs text-gray-400">No sources for this message.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
        {sources.length} source{sources.length !== 1 ? 's' : ''} used
      </p>
      {sources.map((src, i) => <SourceItem key={i} source={src} />)}
    </div>
  );
}
