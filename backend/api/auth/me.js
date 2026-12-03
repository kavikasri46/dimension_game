const { connectToDatabase } = require('../../server/config/database');
const User = require('../../server/models/User');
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

    const user = await User.findById(decoded.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({
      user: {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

