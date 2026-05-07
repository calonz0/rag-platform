const BASE = import.meta.env.VITE_API_URL || '';

export const API_BASE = `${BASE}/api/v1`;

export const EP = {
  health:       `${API_BASE}/health`,
  documents:    `${API_BASE}/documents`,
  upload:       `${API_BASE}/documents/upload`,
  chatMessage:  `${API_BASE}/chat/message`,
  sessions:     `${API_BASE}/chat/sessions`,
  adminStatus:  `${API_BASE}/admin/status`,
};
