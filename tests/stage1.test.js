const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateEmail,
  validateUsername,
  validatePassword,
  validatePhasePayload
} = require('../backend/server/utils/validation');

test('validation helpers accept valid inputs and reject invalid ones', () => {
  assert.equal(validateEmail('zyro@example.com'), true);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(validateUsername('zyro_01'), true);
  assert.equal(validateUsername('ab'), false);
  assert.equal(validatePassword('secret123'), true);
  assert.equal(validatePassword('123'), false);

  const goodPhase = validatePhasePayload({
    phaseNumber: 1,
    score: 450,
    completionTime: 25,
    collectibles: 3
  });
  assert.equal(goodPhase.valid, true);

  const badPhase = validatePhasePayload({
    phaseNumber: 99,
    score: -10,
    completionTime: 0
  });
  assert.equal(badPhase.valid, false);
});

