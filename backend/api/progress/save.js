const { connectToDatabase } = require('../../server/config/database');
const PlayerProgress = require('../../server/models/PlayerProgress');
const { verifyToken } = require('../../server/middleware/auth');
const { validatePhasePayload } = require('../../server/utils/validation');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const decoded = verifyToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const parsed = validatePhasePayload(req.body);
  if (!parsed.valid) {
    return res.status(400).json({ error: parsed.error });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return res.status(503).json({ error: 'Database not configured' });
    }

    let progress = await PlayerProgress.findOne({ userId: decoded.userId });
    if (!progress) {
      progress = new PlayerProgress({ userId: decoded.userId });
    }

    const { phaseNumber, score, completionTime, collectibles } = parsed;
    const isNewPhase = !progress.completedPhases.includes(phaseNumber);
    if (isNewPhase) {
      progress.completedPhases.push(phaseNumber);
      progress.completedPhases.sort((a, b) => a - b);
      progress.totalScore += score;
    }

    const unlockedFromPhase = Math.min(5, Math.floor(phaseNumber / 3) + 1);
    if (unlockedFromPhase > progress.unlockedLevel) {
      progress.unlockedLevel = unlockedFromPhase;
    }

    const key = String(phaseNumber);
    const prevBest = progress.bestTimes.get(key);
    if (prevBest === undefined || completionTime < prevBest) {
      progress.bestTimes.set(key, completionTime);
    }

    const prevColl = progress.collectibles.get(key) || 0;
    if (collectibles > prevColl) {
      progress.collectibles.set(key, collectibles);
    }

    progress.updatedAt = new Date();
    await progress.save();

    return res.status(200).json({ progress });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to save progress' });
  }
};

