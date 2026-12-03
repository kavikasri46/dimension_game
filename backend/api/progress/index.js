const { connectToDatabase } = require('../../server/config/database');
const PlayerProgress = require('../../server/models/PlayerProgress');
const { verifyToken } = require('../../server/middleware/auth');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const decoded = verifyToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return res.status(503).json({ error: 'Database not configured' });
    }

    let progress = await PlayerProgress.findOne({ userId: decoded.userId });
    if (!progress) {
      progress = await PlayerProgress.create({ userId: decoded.userId });
    }

    return res.status(200).json({ progress });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load progress' });
  }
};

