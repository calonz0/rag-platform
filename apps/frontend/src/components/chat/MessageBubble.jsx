import React, { useState } from 'react';
import { Copy, Check, Cpu, User } from 'lucide-react';
import { format } from 'date-fns';
import TimingDisplay from './TimingDisplay';
import clsx from 'clsx';

export default function MessageBubble({ message, onSelectMessage, isSelected }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={clsx('flex gap-3', isUser && 'flex-row-reverse')}>
      {/* Avatar */}
      <div className={clsx(
        'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-1',
        isUser ? 'bg-brand-600' : 'bg-gray-200'
      )}>
        {isUser ? <User size={14} className="text-white" /> : <Cpu size={14} className="text-gray-600" />}
      </div>

      {/* Bubble */}
      <div className={clsx('flex flex-col max-w-[80%]', isUser && 'items-end')}>
        <div
          onClick={() => !isUser && onSelectMessage && onSelectMessage(message)}
          className={clsx(
            'px-4 py-3 rounded-2xl text-sm leading-relaxed',
            isUser
              ? 'bg-brand-600 text-white rounded-tr-sm'
              : clsx(
                  'bg-white border border-gray-200 text-gray-800 rounded-tl-sm cursor-pointer transition-colors',
                  isSelected ? 'border-brand-300 bg-brand-50' : 'hover:border-gray-300'
                )
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* Timing for assistant messages */}
        {!isUser && message.total_ms && (
          <TimingDisplay
            timing={{
              retrievalMs: message.retrieval_ms,
              generationMs: message.generation_ms,
              totalMs: message.total_ms,
            }}
            model={message.model_name}
          />
        )}

        {/* Meta row */}
        <div className={clsx('flex items-center gap-2 mt-1', isUser && 'flex-row-reverse')}>
          <span className="text-xs text-gray-400">
            {message.created_at ? format(new Date(message.created_at), 'HH:mm') : ''}
          </span>
          {!isUser && (
            <button onClick={copy} className="text-gray-400 hover:text-gray-600 transition-colors" title="Copy">
              {copied ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
            </button>
          )}
          {!isUser && message.sources?.length > 0 && (
            <span className="text-xs text-brand-500 cursor-pointer hover:underline"
              onClick={() => onSelectMessage && onSelectMessage(message)}>
              {message.sources.length} source{message.sources.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
