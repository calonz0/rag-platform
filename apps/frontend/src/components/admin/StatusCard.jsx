import React from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

export default function StatusCard({ title, data, icon: Icon }) {
  const status = data?.status || 'unknown';
  const isOk = status === 'ok';
  const isError = status === 'error';

  return (
    <div className={clsx(
      'p-4 rounded-xl border transition-colors',
      isOk ? 'bg-white border-gray-200' : isError ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
    )}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-gray-500" />}
          <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
        </div>
        {isOk
          ? <CheckCircle size={16} className="text-green-500" />
          : isError
          ? <XCircle size={16} className="text-red-500" />
          : <AlertCircle size={16} className="text-yellow-500" />
        }
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className={clsx(
            'inline-block w-2 h-2 rounded-full',
            isOk ? 'bg-green-400' : isError ? 'bg-red-400' : 'bg-yellow-400'
          )} />
          <span className={clsx(
            'text-sm font-medium capitalize',
            isOk ? 'text-green-700' : isError ? 'text-red-700' : 'text-yellow-700'
          )}>
            {status}
          </span>
        </div>

        {data?.error && (
          <p className="text-xs text-red-600 mt-1">{data.error}</p>
        )}

        {data && Object.entries(data)
          .filter(([k]) => !['status', 'error'].includes(k))
          .slice(0, 4)
          .map(([k, v]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-gray-500 capitalize">{k.replace(/_/g, ' ')}</span>
              <span className="text-gray-700 font-mono truncate max-w-32">
                {typeof v === 'boolean' ? (v ? 'Yes' : 'No') : String(v)}
              </span>
            </div>
          ))
        }
      </div>
    </div>
  );
}
