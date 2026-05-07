import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/documents': 'Documents',
  '/chat':      'Chat',
  '/sessions':  'Sessions',
  '/admin':     'System Status',
  '/settings':  'Settings',
};

export default function Header() {
  const { pathname } = useLocation();
  const base = '/' + pathname.split('/')[1];
  const title = TITLES[base] || 'RAG Assistant';

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <h1 className="text-gray-800 font-semibold text-base">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-green-400" title="System online" />
        <span className="text-xs text-gray-500">System Online</span>
      </div>
    </header>
  );
}
