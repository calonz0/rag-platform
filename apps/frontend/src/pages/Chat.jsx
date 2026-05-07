import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus, Send, Trash2, MessageSquare, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { chatApi } from '../api/chat';
import MessageBubble from '../components/chat/MessageBubble';
import SourcePanel from '../components/chat/SourcePanel';
import ChatModeSelector from '../components/chat/ChatModeSelector';
import TimingDisplay from '../components/chat/TimingDisplay';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ─── Session sidebar ───────────────────────────────────────────────────────────
function SessionSidebar({ sessions, activeId, onSelect, onNew, onDelete }) {
  return (
    <div className="flex flex-col w-52 bg-gray-50 border-r border-gray-200 shrink-0">
      <div className="p-3 border-b border-gray-200">
        <button
          onClick={onNew}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors"
        >
          <Plus size={14} /> New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin py-2">
        {sessions.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-6 px-3">No sessions yet.<br/>Click New Chat to start.</p>
        )}
        {sessions.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`group flex items-start gap-2 px-3 py-2.5 cursor-pointer transition-colors border-l-2 ${
              s.id === activeId
                ? 'bg-brand-50 border-brand-500'
                : 'hover:bg-gray-100 border-transparent'
            }`}
          >
            <MessageSquare size={13} className="text-gray-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700 truncate">{s.title || 'New Conversation'}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {format(new Date(s.updated_at), 'MMM d')} · {s.message_count} msg
              </p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(s.id); }}
              className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 hover:text-red-500 transition-all"
            >
              <Trash2 size={11} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main chat view ────────────────────────────────────────────────────────────
export default function Chat() {
  const { sessionId: urlSessionId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [activeSessionId, setActiveSessionId] = useState(urlSessionId || null);
  const [mode, setMode] = useState('general');
  const [input, setInput] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [sourcePanelOpen, setSourcePanelOpen] = useState(true);
  const [pendingTiming, setPendingTiming] = useState(null);
  const bottomRef = useRef(null);

  const { data: sessionsData, refetch: refetchSessions } = useQuery({
    queryKey: ['sessions'],
    queryFn: () => chatApi.getSessions({ limit: 50 }),
  });

  const { data: sessionData, refetch: refetchMessages } = useQuery({
    queryKey: ['session', activeSessionId],
    queryFn: () => chatApi.getSession(activeSessionId),
    enabled: !!activeSessionId,
  });

  const createSession = useMutation({
    mutationFn: () => chatApi.createSession(mode),
    onSuccess: (data) => {
      setActiveSessionId(data.session.id);
      navigate(`/chat/${data.session.id}`, { replace: true });
      refetchSessions();
    },
  });

  const sendMessage = useMutation({
    mutationFn: ({ sessionId, question }) => chatApi.sendMessage(sessionId, question, mode),
    onSuccess: (data) => {
      setPendingTiming(data.timing);
      refetchMessages();
      refetchSessions();
      // Auto-select the response to show sources
      setSelectedMessage({ role: 'assistant', sources: data.sources, timing: data.timing });
    },
  });

  const deleteSession = useMutation({
    mutationFn: (id) => chatApi.deleteSession(id),
    onSuccess: (_, id) => {
      if (id === activeSessionId) {
        setActiveSessionId(null);
        navigate('/chat', { replace: true });
      }
      refetchSessions();
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessionData?.messages]);

  const handleSend = async () => {
    if (!input.trim() || sendMessage.isPending) return;

    let sid = activeSessionId;
    if (!sid) {
      const r = await createSession.mutateAsync();
      sid = r.session.id;
    }

    const q = input.trim();
    setInput('');
    setPendingTiming(null);
    sendMessage.mutate({ sessionId: sid, question: q });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const sessions = sessionsData?.sessions || [];
  const messages = sessionData?.messages || [];

  return (
    <div className="flex h-full overflow-hidden">
      {/* Session sidebar */}
      <SessionSidebar
        sessions={sessions}
        activeId={activeSessionId}
        onSelect={(id) => { setActiveSessionId(id); navigate(`/chat/${id}`); setSelectedMessage(null); }}
        onNew={() => { createSession.mutate(); setSelectedMessage(null); }}
        onDelete={(id) => deleteSession.mutate(id)}
      />

      {/* Main chat */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-3 px-4 py-2.5 bg-white border-b border-gray-200 shrink-0">
          <ChatModeSelector value={mode} onChange={setMode} disabled={sendMessage.isPending} />
          <div className="flex-1" />
          {sendMessage.isPending && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <LoadingSpinner size="sm" />
              Generating…
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4">
          {!activeSessionId && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <MessageSquare size={40} className="text-gray-300 mb-3" />
              <p className="text-gray-500 font-medium">No conversation selected</p>
              <p className="text-sm text-gray-400 mt-1">Click "New Chat" or select a session from the sidebar.</p>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              onSelectMessage={(m) => { setSelectedMessage(m); setSourcePanelOpen(true); }}
              isSelected={selectedMessage?.id === msg.id}
            />
          ))}

          {sendMessage.isPending && (
            <div className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
                <LoadingSpinner size="sm" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 bg-white border-t border-gray-200 shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your company's documents…"
              rows={1}
              disabled={sendMessage.isPending}
              className="flex-1 resize-none border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 max-h-32 scrollbar-thin"
              style={{ minHeight: '42px' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || sendMessage.isPending}
              className="p-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1.5">
            Enter to send · Shift+Enter for new line · Answers sourced from indexed documents only
          </p>
        </div>
      </div>

      {/* Source panel */}
      {sourcePanelOpen && (
        <div className="w-72 border-l border-gray-200 bg-white flex flex-col shrink-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Sources</h3>
            <button onClick={() => setSourcePanelOpen(false)} className="text-gray-400 hover:text-gray-600">
              <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
            {selectedMessage?.sources
              ? <SourcePanel sources={selectedMessage.sources} />
              : <p className="text-xs text-gray-400 text-center mt-8">Click an AI message to view its sources.</p>
            }
          </div>
        </div>
      )}

      {!sourcePanelOpen && (
        <button
          onClick={() => setSourcePanelOpen(true)}
          className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 bg-white border border-gray-200 rounded-l-lg text-gray-400 hover:text-gray-600 shadow-sm"
        >
          <ChevronLeft size={14} />
        </button>
      )}
    </div>
  );
}
