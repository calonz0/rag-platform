import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import UploadDropzone from '../components/documents/UploadDropzone';
import DocumentTable from '../components/documents/DocumentTable';
import { documentsApi } from '../api/documents';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Documents() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['documents', page, statusFilter],
    queryFn: () => documentsApi.list({ page, limit: 20, status: statusFilter || undefined }),
    refetchInterval: 5000,
  });

  const STATUSES = ['', 'uploaded', 'queued', 'processing', 'indexed', 'failed', 'archived'];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Upload */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h2 className="text-base font-semibold text-gray-800 mb-4">Upload Documents</h2>
        <UploadDropzone onUploaded={() => { setTimeout(refetch, 1000); }} />
      </div>

      {/* Document list */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-gray-800">
              Documents
              {data?.total !== undefined && (
                <span className="ml-2 text-sm font-normal text-gray-400">({data.total})</span>
              )}
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-600 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s || 'All statuses'}</option>
              ))}
            </select>
          </div>
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            <RefreshCw size={12} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : (
          <DocumentTable documents={data?.documents || []} onRefresh={refetch} />
        )}

        {/* Pagination */}
        {data && data.total > 20 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, data.total)} of {data.total}
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Previous
              </button>
              <button
                disabled={page * 20 >= data.total}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
