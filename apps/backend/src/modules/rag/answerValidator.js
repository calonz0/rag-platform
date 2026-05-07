const NOT_FOUND_MARKERS = [
  "don't have information",
  'not available in the current knowledge base',
  'not found in the context',
  'no information available',
  'cannot find information',
];

function isNotFound(text) {
  const lower = text.toLowerCase();
  return NOT_FOUND_MARKERS.some((m) => lower.includes(m));
}

function validate(answer, sources) {
  return {
    answer: answer.trim(),
    hasAnswer: !isNotFound(answer),
    sourceCount: sources.length,
  };
}

module.exports = { validate };
