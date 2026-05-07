import React from 'react';
import { ChevronDown } from 'lucide-react';

const MODES = [
  { value: 'general',          label: 'General Knowledge'     },
  { value: 'customer_service', label: 'Customer Service'      },
  { value: 'technical_support',label: 'Technical Support'     },
  { value: 'sales',            label: 'Sales Assistant'       },
  { value: 'warranty',         label: 'Warranty & Returns'    },
  { value: 'compatibility',    label: 'Product Compatibility' },
];

export default function ChatModeSelector({ value, onChange, disabled }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="appearance-none pl-3 pr-8 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50"
      >
        {MODES.map((m) => (
          <option key={m.value} value={m.value}>{m.label}</option>
        ))}
      </select>
      <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  );
}

export { MODES };
