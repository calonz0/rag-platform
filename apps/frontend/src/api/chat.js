import client from './client';

export const chatApi = {
  sendMessage:   (sessionId, question, mode) =>
    client.post('/chat/message', { sessionId, question, mode }).then((r) => r.data),

  createSession: (mode, title) =>
    client.post('/chat/sessions', { mode, title }).then((r) => r.data),

  getSessions:   (params) =>
    client.get('/chat/sessions', { params }).then((r) => r.data),

  getSession:    (id) =>
    client.get(`/chat/sessions/${id}`).then((r) => r.data),

  deleteSession: (id) =>
    client.delete(`/chat/sessions/${id}`).then((r) => r.data),
};
