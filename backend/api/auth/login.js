const bcrypt = require('bcryptjs');
const { connectToDatabase } = require('../../server/config/database');
const User = require('../../server/models/User');
const { signToken } = require('../../server/middleware/auth');
const { validateEmail, validatePassword } = require('../../server/utils/validation');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body || {};
  if (!validateEmail(email) || !validatePassword(password)) {
    return res.status(400).json({ error: 'Valid email and password are required' });
  }

  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return res.status(503).json({ error: 'Database not configured. Use Guest Play or configure MONGODB_URI.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({ userId: user._id.toString(), username: user.username });
    return res.status(200).json({
      token,
      user: { id: user._id.toString(), username: user.username, email: user.email }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed' });
  }
};

