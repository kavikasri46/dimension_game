const { connectToDatabase } = require('../server/config/database');
const PlayerProgress = require('../server/models/PlayerProgress');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return res.status(200).json({ leaderboard: [], database: 'not_configured' });
    }

    const top = await PlayerProgress.find({})
      .sort({ totalScore: -1 })
      .limit(10)
      .populate('userId', 'username');

    const leaderboard = top
      .filter((entry) => entry.userId)
      .map((entry, idx) => ({
        rank: idx + 1,
        username: entry.userId.username,
        totalScore: entry.totalScore,
        completedPhases: entry.completedPhases.length,
        unlockedLevel: entry.unlockedLevel
      }));

    return res.status(200).json({ leaderboard });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load leaderboard' });
  }
};

