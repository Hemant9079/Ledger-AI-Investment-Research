/**
 * lib/mongodb.ts
 * Singleton Mongoose connection — reuses the connection across
 * Next.js hot-reloads in dev and across serverless invocations in prod.
 */

import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error(
    "Please define MONGODB_URI in your .env file"
  );
}

/** Cached connection stored on the global object (survives HMR in dev). */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Extend globalThis so TypeScript is happy
declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache ?? { conn: null, promise: null };
global._mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      dbName: "ledger",           // all collections live in the "ledger" database
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
