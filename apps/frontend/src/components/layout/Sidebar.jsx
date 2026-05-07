import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FileText, MessageSquare, History,
  Shield, Settings, Cpu, ChevronRight,
} from 'lucide-react';
import clsx from 'clsx';

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/documents',  icon: FileText,        label: 'Documents'  },
  { to: '/chat',       icon: MessageSquare,   label: 'Chat'       },
  { to: '/sessions',   icon: History,         label: 'Sessions'   },
  { to: '/admin',      icon: Shield,          label: 'System'     },
  { to: '/settings',   icon: Settings,        label: 'Settings'   },
];

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-56 bg-gray-900 min-h-screen shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-gray-800">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-600">
          <Cpu size={18} className="text-white" />
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-tight">RAG Assistant</p>
          <p className="text-gray-500 text-xs">Electronics KB</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              )
            }
          >
            <Icon size={16} />
            <span className="flex-1">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-800">
        <p className="text-gray-600 text-xs">v1.0.0 · Local-first RAG</p>
      </div>
    </aside>
  );
}
