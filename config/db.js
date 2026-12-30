// =====================================================
// config/db.js - environment-based, cached MongoDB connection
// =====================================================

require("dotenv").config();
const mongoose = require("mongoose");

const cache = globalThis.__mongooseConnectionCache ||
  (globalThis.__mongooseConnectionCache = { connection: null, promise: null });

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is required");
  }

  if (cache.connection) return cache.connection;

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri).catch((error) => {
      cache.promise = null;
      throw error;
    });
  }

  cache.connection = await cache.promise;
  return cache.connection;
}

module.exports = connectDB;
