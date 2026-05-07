const { retrieve } = require('./retriever');
const { buildPrompt } = require('./promptBuilder');
const { formatSources } = require('./sourceFormatter');
const { validate } = require('./answerValidator');
const { generateCompletion } = require('../ai/llmClient');
const { startTimer, elapsed } = require('../../utils/timing');
const config = require('../../config');
const logger = require('../../utils/logger');

async function chat(question, mode = 'general') {
  const totalTimer = startTimer();

  // Retrieval
  const retrieveTimer = startTimer();
  const chunks = await retrieve(question, config.rag.topKResults);
  const retrievalMs = elapsed(retrieveTimer);
  logger.info(`Retrieved ${chunks.length} chunks in ${retrievalMs}ms`);

  if (chunks.length === 0) {
    return {
      answer: "I don't have information about that in the current knowledge base. Please ensure relevant documents have been uploaded and indexed.",
      sources: [],
      timing: { retrievalMs, generationMs: 0, totalMs: elapsed(totalTimer) },
      model: config.ollama.llmModel,
    };
  }

  // Generation
  const prompt = buildPrompt(question, chunks, mode);
  const genTimer = startTimer();
  const completion = await generateCompletion(prompt, { maxTokens: 1024 });
  const generationMs = elapsed(genTimer);
  logger.info(`Generated answer in ${generationMs}ms (${completion.evalCount ?? '?'} tokens)`);

  const formattedSources = formatSources(chunks);
  const { answer } = validate(completion.text, formattedSources);

  return {
    answer,
    sources: formattedSources,
    timing: { retrievalMs, generationMs, totalMs: elapsed(totalTimer) },
    model: completion.model || config.ollama.llmModel,
  };
}

module.exports = { chat };
