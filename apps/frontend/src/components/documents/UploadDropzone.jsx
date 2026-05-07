import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, CheckCircle, AlertCircle, X } from 'lucide-react';
import clsx from 'clsx';
import { documentsApi } from '../../api/documents';

const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'text/csv': ['.csv'],
  'text/plain': ['.txt'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/msword': ['.doc'],
};

function FileRow({ file, state }) {
  return (
    <div className="flex items-center gap-3 py-2 px-3 bg-gray-50 rounded-lg">
      <FileText size={16} className="text-gray-400 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
        <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
      </div>
      {state.status === 'uploading' && (
        <div className="flex items-center gap-2">
          <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 transition-all" style={{ width: `${state.progress}%` }} />
          </div>
          <span className="text-xs text-gray-500">{state.progress}%</span>
        </div>
      )}
      {state.status === 'done' && <CheckCircle size={16} className="text-green-500" />}
      {state.status === 'error' && <AlertCircle size={16} className="text-red-500" title={state.error} />}
    </div>
  );
}

export default function UploadDropzone({ onUploaded }) {
  const [files, setFiles] = useState([]);

  const onDrop = async (accepted) => {
    const newEntries = accepted.map((f) => ({ file: f, status: 'uploading', progress: 0 }));
    setFiles((prev) => [...prev, ...newEntries]);

    for (const entry of newEntries) {
      const idx = files.length + newEntries.indexOf(entry);
      try {
        await documentsApi.upload(entry.file, (progress) => {
          setFiles((prev) => prev.map((e, i) => i === idx ? { ...e, progress } : e));
        });
        setFiles((prev) => prev.map((e, i) => i === idx ? { ...e, status: 'done' } : e));
        onUploaded && onUploaded();
      } catch (err) {
        setFiles((prev) => prev.map((e, i) => i === idx ? { ...e, status: 'error', error: err.message } : e));
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: 100 * 1024 * 1024,
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
          isDragActive ? 'border-brand-500 bg-brand-50' : 'border-gray-300 hover:border-brand-400 hover:bg-gray-50'
        )}
      >
        <input {...getInputProps()} />
        <Upload size={32} className={clsx('mx-auto mb-3', isDragActive ? 'text-brand-500' : 'text-gray-400')} />
        <p className="text-sm font-medium text-gray-700">
          {isDragActive ? 'Drop files here…' : 'Drag & drop files or click to browse'}
        </p>
        <p className="text-xs text-gray-400 mt-1">PDF, DOCX, XLSX, CSV, TXT · up to 100 MB each</p>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((entry, i) => (
            <FileRow key={i} file={entry.file} state={entry} />
          ))}
          <button
            onClick={() => setFiles([])}
            className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
          >
            <X size={12} /> Clear list
          </button>
        </div>
      )}
    </div>
  );
}
