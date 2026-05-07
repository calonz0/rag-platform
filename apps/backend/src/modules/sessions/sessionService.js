const repo = require('./sessionRepository');

function notFound() { const e = new Error('Session not found'); e.status = 404; return e; }

async function createSession(data) { return repo.create(data); }

async function getSessions(query) { return repo.findAll(query); }

async function getSessionById(id) {
  const s = await repo.findById(id);
  if (!s) throw notFound();
  return s;
}

async function getSessionMessages(id) {
  const s = await repo.findById(id);
  if (!s) throw notFound();
  return repo.getMessages(id);
}

async function updateSessionTitle(id, title) { return repo.updateTitle(id, title); }

async function deleteSession(id) {
  const s = await repo.findById(id);
  if (!s) throw notFound();
  return repo.deleteById(id);
}

module.exports = { createSession, getSessions, getSessionById, getSessionMessages, updateSessionTitle, deleteSession };
