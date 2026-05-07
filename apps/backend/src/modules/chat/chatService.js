const ragService = require('../rag/ragService');
const chatRepository = require('./chatRepository');
const sessionRepository = require('../sessions/sessionRepository');

async function sendMessage(sessionId, question, mode) {
  const session = await sessionRepository.findById(sessionId);
  if (!session) { const e = new Error('Session not found'); e.status = 404; throw e; }

  // Persist user turn
  await chatRepository.saveMessage({ sessionId, role: 'user', content: question });

  // RAG
  const result = await ragService.chat(question, mode || session.mode);

  // Persist assistant turn
  const assistantMsg = await chatRepository.saveMessage({
    sessionId,
    role: 'assistant',
    content: result.answer,
    modelName: result.model,
    retrievalMs: result.timing.retrievalMs,
    generationMs: result.timing.generationMs,
    totalMs: result.timing.totalMs,
    metadata: { mode: mode || session.mode },
  });

  // Persist sources
  await chatRepository.saveSources(
    assistantMsg.id,
    result.sources.map((s) => ({
      documentId: s.documentId,
      chunkContent: s.chunkContent,
      relevanceScore: s.relevanceScore,
      filename: s.filename,
      chunkIndex: s.chunkIndex,
    }))
  );

  // Update session
  await sessionRepository.incrementMessageCount(sessionId);
  if (session.message_count === 0) {
    await sessionRepository.updateTitle(sessionId, question.slice(0, 60) + (question.length > 60 ? '...' : ''));
  }

  return {
    messageId: assistantMsg.id,
    answer: result.answer,
    sources: result.sources,
    timing: result.timing,
    model: result.model,
  };
}

module.exports = { sendMessage };
