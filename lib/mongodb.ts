import dns from "dns";
import mongoose from "mongoose";

// Fix Windows Node.js c-ares SRV resolution when local/ISP DNS refuses SRV queries
try {
  const servers = dns.getServers();
  if (servers.some((s) => s === "127.0.0.1" || s === "::1" || s.startsWith("fec0:"))) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
} catch {
  // Ignore in restricted runtimes
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  lastFailAt: number;
  lastError: string | null;
};

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global._mongooseCache ?? {
  conn: null,
  promise: null,
  lastFailAt: 0,
  lastError: null,
};
global._mongooseCache = cached;

export function getLastDbError() {
  return cached.lastError;
}

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  // Avoid blocking every request for 5s if Atlas recently failed within the last 15s
  if (!cached.promise && cached.lastFailAt && Date.now() - cached.lastFailAt < 15000) {
    throw new Error(cached.lastError || "MongoDB connection recently failed; retrying shortly.");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((m) => {
        cached.lastFailAt = 0;
        cached.lastError = null;
        return m;
      })
      .catch(async (err: Error) => {
        if (err.message.includes("querySrv")) {
          try {
            dns.setServers(["8.8.8.8", "1.1.1.1"]);
            const retry = await mongoose.connect(uri, {
              bufferCommands: false,
              serverSelectionTimeoutMS: 5000,
            });
            cached.lastFailAt = 0;
            cached.lastError = null;
            return retry;
          } catch (retryErr) {
            err = retryErr as Error;
          }
        }
        cached.promise = null;
        cached.conn = null;
        cached.lastFailAt = Date.now();
        cached.lastError = err.message;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
