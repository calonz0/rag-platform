function startTimer() {
  return Date.now();
}

function elapsed(start) {
  return Date.now() - start;
}

module.exports = { startTimer, elapsed };
