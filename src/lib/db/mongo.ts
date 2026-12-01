/**
 * The connection to MongoDB, shared by the whole server.
 *
 * Two things make this more than `new MongoClient(uri).db()`:
 *  - While developing, Next.js reloads modules on every change; keeping the
 *    client on globalThis stops each reload from opening a new connection.
 *  - If the first connection attempt fails (say MongoDB wasn't started yet),
 *    the driver closes that client for good. So when a client closes, the
 *    next use makes a fresh one, and clari recovers once MongoDB is up.
 */
import { MongoClient, type Db } from "mongodb";

/** Survives Next.js reloads while developing. */
const shared = globalThis as typeof globalThis & { clariMongo?: MongoClient | null };

/**
 * The database clari uses (named in MONGODB_URI, e.g. .../clari).
 * Every use is passed on to the database of a live client.
 */
export const database: Db = new Proxy({} as Db, {
  get(_, property) {
    const liveDatabase = liveClient().db();
    const value = Reflect.get(liveDatabase, property, liveDatabase);
    return typeof value === "function" ? value.bind(liveDatabase) : value;
  },
});

/** The shared client, or a new one if there is none yet or the last one closed. */
function liveClient(): MongoClient {
  shared.clariMongo ??= newClient();
  return shared.clariMongo;
}

/** A client that forgets itself when it closes, so the next use starts afresh. */
function newClient(): MongoClient {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing: copy it from .env.example into .env.local");
  const client = new MongoClient(uri);
  client.on("topologyClosed", () => {
    if (shared.clariMongo === client) shared.clariMongo = null;
  });
  return client;
}
