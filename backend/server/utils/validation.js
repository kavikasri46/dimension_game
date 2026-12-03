function validateEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validateUsername(username) {
  if (typeof username !== 'string') return false;
  const trimmed = username.trim();
  return trimmed.length >= 3 && trimmed.length <= 24 && /^[a-zA-Z0-9_]+$/.test(trimmed);
}

function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6 && password.length <= 128;
}

function validatePhasePayload(body) {
  if (!body || typeof body !== 'object') return { valid: false, error: 'Invalid payload' };
  const phaseNumber = Number(body.phaseNumber);
  const score = Number(body.score);
  const completionTime = Number(body.completionTime);
  const collectibles = Number(body.collectibles ?? 0);

  if (!Number.isInteger(phaseNumber) || phaseNumber < 1 || phaseNumber > 15) {
    return { valid: false, error: 'phaseNumber must be an integer between 1 and 15' };
  }
  if (!Number.isFinite(score) || score < 0 || score > 50000) {
    return { valid: false, error: 'Invalid score range' };
  }
  if (!Number.isFinite(completionTime) || completionTime < 1 || completionTime > 36000) {
    return { valid: false, error: 'Invalid completionTime' };
  }
  if (!Number.isInteger(collectibles) || collectibles < 0 || collectibles > 100) {
    return { valid: false, error: 'Invalid collectibles count' };
  }

  return { valid: true, phaseNumber, score, completionTime, collectibles };
}

module.exports = {
  validateEmail,
  validateUsername,
  validatePassword,
  validatePhasePayload
};

