import React from 'react';
import clsx from 'clsx';

const STATUS_MAP = {
  uploaded:   { label: 'Uploaded',   color: 'bg-gray-100 text-gray-700'   },
  queued:     { label: 'Queued',     color: 'bg-blue-100 text-blue-700'   },
  processing: { label: 'Processing', color: 'bg-yellow-100 text-yellow-700', pulse: true },
  parsed:     { label: 'Parsed',     color: 'bg-indigo-100 text-indigo-700' },
  chunked:    { label: 'Chunked',    color: 'bg-purple-100 text-purple-700' },
  embedded:   { label: 'Embedded',   color: 'bg-teal-100 text-teal-700'   },
  indexed:    { label: 'Indexed',    color: 'bg-green-100 text-green-700' },
  failed:     { label: 'Failed',     color: 'bg-red-100 text-red-700'     },
  archived:   { label: 'Archived',   color: 'bg-gray-200 text-gray-500'   },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: 'bg-gray-100 text-gray-600' };
  return (
    <span className={clsx('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', cfg.color)}>
      {cfg.pulse && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse" />}
      {cfg.label}
    </span>
  );
}
