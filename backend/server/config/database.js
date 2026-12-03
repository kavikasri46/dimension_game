const mongoose = require('mongoose');

let cached = global.__mongooseConnection;

if (!cached) {
  cached = global.__mongooseConnection = { conn: null, promise: null };
}

/**
 * Connects to MongoDB Atlas using a cached connection across serverless invocations.
 * Returns null gracefully if MONGODB_URI is not configured.
 */
async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>')) {
    return null;
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}

module.exports = { connectToDatabase };

