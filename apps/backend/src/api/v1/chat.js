const express = require('express');
const router = express.Router();
const chatService = require('../../modules/chat/chatService');
const sessionService = require('../../modules/sessions/sessionService');

router.post('/message', async (req, res, next) => {
  try {
    const { sessionId, question, mode } = req.body;
    if (!sessionId) return res.status(400).json({ error: { message: 'sessionId is required' } });
    if (!question?.trim()) return res.status(400).json({ error: { message: 'question is required' } });

    const result = await chatService.sendMessage(sessionId, question.trim(), mode);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/sessions', async (req, res, next) => {
  try {
    const { mode, title } = req.body;
    const session = await sessionService.createSession({ mode, title });
    res.status(201).json({ session });
  } catch (err) { next(err); }
});

router.get('/sessions', async (req, res, next) => {
  try {
    const result = await sessionService.getSessions({
      page: parseInt(req.query.page || '1', 10),
      limit: parseInt(req.query.limit || '20', 10),
    });
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/sessions/:id', async (req, res, next) => {
  try {
    const [session, messages] = await Promise.all([
      sessionService.getSessionById(req.params.id),
      sessionService.getSessionMessages(req.params.id),
    ]);
    res.json({ session, messages });
  } catch (err) { next(err); }
});

router.delete('/sessions/:id', async (req, res, next) => {
  try {
    await sessionService.deleteSession(req.params.id);
    res.json({ message: 'Session deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
