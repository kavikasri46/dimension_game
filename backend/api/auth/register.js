const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../../server/config/database');
const User = require('../../server/models/User');
const PlayerProgress = require('../../server/models/PlayerProgress');
const { signToken } = require('../../server/middleware/auth');
const {
  validateEmail,
  validateUsername,
  validatePassword
} = require('../../server/utils/validation');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { username, email, password } = req.body || {};
  if (!validateUsername(username)) {
    return res.status(400).json({ error: 'Username must be 3-24 alphanumeric/underscore characters' });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  if (!validatePassword(password)) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return res.status(503).json({ error: 'Database not configured. Use Guest Play or configure MONGODB_URI.' });
    }

    const existing = await User.findOne({
      $or: [{ email: email.trim().toLowerCase() }, { username: username.trim() }]
    });
    if (existing) {
      return res.status(409).json({ error: 'Username or email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      passwordHash
    });

    await PlayerProgress.create({ userId: user._id });

    const token = signToken({ userId: user._id.toString(), username: user.username });
    return res.status(201).json({
      token,
      user: { id: user._id.toString(), username: user.username, email: user.email }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed' });
  }
};

