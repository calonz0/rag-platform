import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Trash2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { chatApi } from '../api/chat';
import LoadingSpinner from '../components/common/LoadingSpinner';

const MODE_LABELS = {
  general: 'General', customer_service: 'Customer Service',
  technical_support: 'Tech Support', sales: 'Sales',
  warranty: 'Warranty & Returns', compatibility: 'Compatibility',
};

export default function Sessions() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['sessions', page],
    queryFn: () => chatApi.getSessions({ page, limit: 20 }),
  });

  const del = useMutation({
    mutationFn: chatApi.deleteSession,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sessions'] }),
  });

  if (isLoading) return <div className="flex justify-center pt-20"><LoadingSpinner /></div>;

  const sessions = data?.sessions || [];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-800">
            Chat Sessions
            <span className="ml-2 text-sm font-normal text-gray-400">({data?.total ?? 0})</span>
          </h2>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <MessageSquare size={32} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No sessions yet. Start a chat to create your first session.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {sessions.map((s) => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors group">
                <div className="w-9 h-9 bg-brand-50 rounded-full flex items-center justify-center shrink-0">
                  <MessageSquare size={16} className="text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{s.title || 'Untitled conversation'}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-400">{s.message_count} messages</span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs text-gray-400 capitalize">{MODE_LABELS[s.mode] || s.mode}</span>
                    <span className="text-xs text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{format(new Date(s.updated_at), 'MMM d, yyyy HH:mm')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => nav(`/chat/${s.id}`)}
                    className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                    title="Open"
                  >
                    <ExternalLink size={14} />
                  </button>
                  <button
                    onClick={() => confirm('Delete this session?') && del.mutate(s.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {data && data.total > 20 && (
          <div className="flex justify-between items-center px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">{data.total} total</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 text-xs border border-gray-200 rounded disabled:opacity-40">Prev</button>
              <button disabled={page * 20 >= data.total} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 text-xs border border-gray-200 rounded disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
