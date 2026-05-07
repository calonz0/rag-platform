const MODES = {
  general: {
    label: 'General Knowledge',
    system: 'You are a knowledgeable internal assistant for an electronics retail company.',
  },
  customer_service: {
    label: 'Customer Service',
    system: 'You are a customer service specialist for an electronics retail company. Help resolve customer inquiries.',
  },
  technical_support: {
    label: 'Technical Support',
    system: 'You are a technical support expert for an electronics retail company. Provide precise technical guidance.',
  },
  sales: {
    label: 'Sales Assistant',
    system: 'You are a sales assistant for an electronics retail company. Help with product information and recommendations.',
  },
  warranty: {
    label: 'Warranty & Returns',
    system: 'You are a warranty and returns specialist for an electronics retail company. Answer questions about policies and procedures.',
  },
  compatibility: {
    label: 'Product Compatibility',
    system: 'You are a product compatibility expert for an electronics retail company. Answer compatibility questions accurately.',
  },
};

function buildPrompt(question, contextChunks, mode = 'general') {
  const modeConf = MODES[mode] || MODES.general;

  const contextBlock = contextChunks
    .map((c, i) => `[Source ${i + 1}: ${c.filename}]\n${c.content}`)
    .join('\n\n---\n\n');

  return `${modeConf.system}

CRITICAL RULES — YOU MUST FOLLOW THESE EXACTLY:
1. Answer ONLY using information from the RETRIEVED CONTEXT below.
2. If the answer is not present in the context, respond: "I don't have information about that in the current knowledge base."
3. NEVER invent facts, specifications, prices, or policies not found in the context.
4. Cite your sources using the format (Source N) after each claim.
5. Be concise, accurate, and professional.

RETRIEVED CONTEXT:
${contextBlock}

QUESTION: ${question}

ANSWER:`;
}

module.exports = { buildPrompt, MODES };
