import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Missing environment variable: MONGODB_URI');
}

/**
 * Cached connection shape — holds either a resolved connection
 * or an in-flight promise so concurrent calls share the same attempt.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

/**
 * Extend the Node.js global type so TypeScript recognises our cache property
 * without resorting to `any`.
 */
declare global {
  // `var` is required here — `let`/`const` declarations are not added to `globalThis`.
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

/**
 * In development, Next.js hot-reloads the module graph on every file change,
 * which would create a new connection on each reload.
 * Storing the cache on `global` persists it across those reloads.
 * In production the module is only evaluated once, so this is a no-op there.
 */
const cached: MongooseCache = (global.mongooseCache ??= { conn: null, promise: null });

/**
 * Returns a Mongoose instance connected to MongoDB.
 *
 * - First call: opens the connection and caches it.
 * - Subsequent calls: returns the already-open connection immediately.
 */
async function connectDB(): Promise<typeof mongoose> {
  // Re-use an existing, open connection.
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection attempt is already in flight, wait for it instead of
  // opening a second one.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      // Prevents Mongoose from buffering commands when disconnected.
      // Any operation attempted while offline will fail fast instead of queuing.
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset the promise so the next call can retry the connection.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectDB;
