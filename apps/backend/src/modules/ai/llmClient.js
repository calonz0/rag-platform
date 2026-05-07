const fetch = require('node-fetch');
const config = require('../../config');
const logger = require('../../utils/logger');

async function generateCompletion(prompt, options = {}) {
  const body = {
    model: options.model || config.ollama.llmModel,
    prompt,
    stream: false,
    options: {
      temperature: options.temperature ?? 0.1,
      top_p: options.topP ?? 0.9,
      num_predict: options.maxTokens ?? 1024,
      stop: options.stop || [],
    },
  };

  logger.debug(`LLM request to ${config.ollama.llmModel}, prompt length: ${prompt.length}`);

  const response = await fetch(`${config.ollama.url}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    timeout: 120000,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LLM API ${response.status}: ${text}`);
  }

  const data = await response.json();
  return {
    text: data.response || '',
    model: data.model,
    evalCount: data.eval_count,
    promptEvalCount: data.prompt_eval_count,
    doneReason: data.done_reason,
  };
}

module.exports = { generateCompletion };
