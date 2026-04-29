import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_DB_URI;

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = global.__mongooseCache || { conn: null, promise: null };

if (!global.__mongooseCache) {
  global.__mongooseCache = cache;
}

export async function connectDB() {
  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    if (!MONGODB_URI) {
      throw new Error("Missing MongoDB URI. Set MONGODB_URI (or MONGO_DB_URI) in .env");
    }

    const uri = MONGODB_URI as string;
    cache.promise = mongoose.connect(uri, {
      dbName: process.env.MONGODB_DB || "kabhari",
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
      socketTimeoutMS: 20000,
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
