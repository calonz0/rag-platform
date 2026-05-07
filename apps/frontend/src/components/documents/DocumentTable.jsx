import React from 'react';
import { format } from 'date-fns';
import { RefreshCw, Archive, Trash2, Eye } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { documentsApi } from '../../api/documents';

function FileTypeIcon({ type }) {
  const colors = {
    pdf: 'bg-red-100 text-red-700',
    xlsx: 'bg-green-100 text-green-700',
    xls: 'bg-green-100 text-green-700',
    csv: 'bg-teal-100 text-teal-700',
    txt: 'bg-gray-100 text-gray-700',
    docx: 'bg-blue-100 text-blue-700',
    doc: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-bold uppercase ${colors[type] || 'bg-gray-100 text-gray-500'}`}>
      {type}
    </span>
  );
}

function ActionBtn({ onClick, title, icon: Icon, variant = 'gray' }) {
  const colors = {
    gray: 'text-gray-400 hover:text-gray-700 hover:bg-gray-100',
    red: 'text-red-400 hover:text-red-600 hover:bg-red-50',
  };
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${colors[variant]}`}
    >
      <Icon size={14} />
    </button>
  );
}

export default function DocumentTable({ documents, onRefresh }) {
  const handleReprocess = async (id) => {
    await documentsApi.reprocess(id);
    onRefresh();
  };

  const handleArchive = async (id) => {
    if (confirm('Archive this document?')) {
      await documentsApi.archive(id);
      onRefresh();
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Permanently delete this document and all its indexed data?')) {
      await documentsApi.delete(id);
      onRefresh();
    }
  };

  if (!documents || documents.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-sm">No documents uploaded yet.</p>
        <p className="text-xs mt-1">Use the dropzone above to add your first document.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left">
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">File</th>
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">Type</th>
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">Status</th>
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">Chunks</th>
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">Ver</th>
            <th className="pb-3 pr-4 font-medium text-gray-500 text-xs uppercase">Uploaded</th>
            <th className="pb-3 font-medium text-gray-500 text-xs uppercase">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {documents.map((doc) => (
            <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 pr-4">
                <div>
                  <p className="font-medium text-gray-800 max-w-xs truncate">{doc.original_name}</p>
                  <p className="text-xs text-gray-400">{(doc.file_size / 1024).toFixed(1)} KB</p>
                </div>
              </td>
              <td className="py-3 pr-4"><FileTypeIcon type={doc.file_type} /></td>
              <td className="py-3 pr-4"><StatusBadge status={doc.status} /></td>
              <td className="py-3 pr-4">
                <span className="text-gray-700 font-mono">{doc.chunk_count || 0}</span>
              </td>
              <td className="py-3 pr-4">
                <span className="text-gray-500">v{doc.version}</span>
              </td>
              <td className="py-3 pr-4 text-gray-500 text-xs whitespace-nowrap">
                {format(new Date(doc.created_at), 'MMM d, yyyy HH:mm')}
              </td>
              <td className="py-3">
                <div className="flex items-center gap-0.5">
                  <ActionBtn icon={RefreshCw} title="Reprocess" onClick={() => handleReprocess(doc.id)} />
                  <ActionBtn icon={Archive} title="Archive" onClick={() => handleArchive(doc.id)} />
                  <ActionBtn icon={Trash2} title="Delete" onClick={() => handleDelete(doc.id)} variant="red" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
