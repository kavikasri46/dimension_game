const { connectToDatabase } = require('../server/config/database');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let dbStatus = 'not_configured';
  try {
    const conn = await connectToDatabase();
    dbStatus = conn ? 'connected' : 'not_configured';
  } catch (err) {
    dbStatus = 'error';
  }

  return res.status(200).json({
    ok: true,
    game: 'PHASE PLATFORM – THE LOST DIMENSIONS',
    gameId: 'G0039',
    database: dbStatus,
    timestamp: new Date().toISOString()
  });
};

