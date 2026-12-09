import { MongoClient, type Db, type Collection, type Document } from "mongodb";

const DB_NAME = "smart_prince_store";

function sanitizeErrorMessage(message: string): string {
  return message
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, "mongodb://<credentials>@")
    .replace(/(MONGODB_URI|password|pwd|user|username)=[^&\s]+/gi, "$1=<redacted>");
}

function logMongoError(context: string, error: unknown): void {
  const e = error as any;
  const raw =
    error instanceof Error && error.message
      ? error.message
      : typeof error === "string" && error
        ? error
        : "Unknown MongoDB error.";
  console.error(context, {
    name: typeof e?.name === "string" ? e.name : "Error",
    code: typeof e?.code === "string" || typeof e?.code === "number" ? e.code : null,
    message: sanitizeErrorMessage(raw),
  });
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Add it to .env (mongodb+srv://.../smart_prince_store?...).",
    );
  }
  return uri;
}

interface MongoCache {
  clientPromise?: Promise<MongoClient>;
  indexesReady?: Promise<void>;
}

const globalForMongo = globalThis as typeof globalThis & {
  __smartPrinceMongo?: MongoCache;
};

const cache: MongoCache = (globalForMongo.__smartPrinceMongo ??= {});

export const COLLECTIONS = {
  stores: "stores",
  categories: "categories",
  products: "products",
  orders: "orders",
  rentals: "rentals",
  cctvRequests: "cctv_requests",
  users: "users",
  activityLogs: "activity_logs",
} as const;

/**
 * Cached MongoClient promise. Reusing the same connection avoids exhausting the
 * Atlas connection pool during Vite HMR reloads and on serverless hostings
 * such as Vercel.
 */
export function getClientPromise(): Promise<MongoClient> {
  if (cache.clientPromise) return cache.clientPromise;

  // Resolve the URI first. If it is missing/invalid we return a rejected
  // promise instead of throwing synchronously so callers always get to run
  // their catch/finally blocks (important on serverless cold starts).
  let uri: string;
  try {
    uri = getMongoUri();
  } catch (error) {
    logMongoError("[MongoDB] configuration error:", error);
    return Promise.reject(error);
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    socketTimeoutMS: 12000,
    retryWrites: true,
  });
  cache.clientPromise = client.connect().catch((error) => {
    // Do not cache a rejected promise - allow the next request/boot to retry.
    cache.clientPromise = undefined;
    logMongoError("[MongoDB] client.connect failed:", error);
    throw error;
  });
  return cache.clientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(DB_NAME);
}

export async function getCollection<T extends Document = Document>(
  name: string,
): Promise<Collection<T>> {
  const db = await getDb();
  return db.collection<T>(name);
}

export async function ensureIndexes(): Promise<void> {
  if (!cache.indexesReady) {
    cache.indexesReady = (async () => {
      const db = await getDb();
      await Promise.all([
        db.collection(COLLECTIONS.stores).createIndex({ id: 1 }, { unique: true }),
        db
          .collection(COLLECTIONS.categories)
          .createIndex({ name: 1 }, { unique: true }),
        db.collection(COLLECTIONS.products).createIndex({ id: 1 }, { unique: true }),
        db.collection(COLLECTIONS.products).createIndex({ category: 1 }),
        db.collection(COLLECTIONS.orders).createIndex({ id: 1 }, { unique: true }),
        db.collection(COLLECTIONS.orders).createIndex({ createdAt: -1 }),
        db.collection(COLLECTIONS.rentals).createIndex({ id: 1 }, { unique: true }),
        db.collection(COLLECTIONS.rentals).createIndex({ createdAt: -1 }),
        db.collection(COLLECTIONS.cctvRequests).createIndex({ id: 1 }, { unique: true }),
        db.collection(COLLECTIONS.cctvRequests).createIndex({ createdAt: -1 }),
        db.collection(COLLECTIONS.users).createIndex({ email: 1 }, { unique: true }),
        db
          .collection(COLLECTIONS.activityLogs)
          .createIndex({ createdAt: -1 }),
      ]);
    })().catch((error) => {
      cache.indexesReady = undefined;
      logMongoError("[MongoDB] ensureIndexes failed:", error);
      throw error;
    });
  }
  return cache.indexesReady;
}

/**
 * Connect, verify the database is reachable and make sure indexes exist.
 * Logs a clear confirmation that MongoDB is connected.
 */
async function ensureCollections(db: Db): Promise<void> {
  const existing = await db.listCollections({}, { nameOnly: true }).toArray();
  const existingNames = new Set(existing.map((collection) => collection.name));
  for (const name of Object.values(COLLECTIONS)) {
    if (!existingNames.has(name)) {
      try {
        await db.createCollection(name);
      } catch (error) {
        // A concurrent boot may have created it first; ignore duplicate errors.
        if (!(error instanceof Error) || !/already exists/i.test(error.message)) {
          throw error;
        }
      }
    }
  }
}

export async function connectToDatabase(): Promise<Db> {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });

    // Collection/index setup is best-effort. Serverless and read-only MongoDB
    // users may not be allowed to run DDL statements; that must never prevent
    // the API from booting or serving existing data.
    try {
      await ensureCollections(db);
    } catch (error) {
      logMongoError("[MongoDB] ensureCollections failed (continuing):", error);
    }
    try {
      await ensureIndexes();
    } catch (error) {
      logMongoError("[MongoDB] ensureIndexes failed (continuing):", error);
    }

    console.log(
      `[MongoDB] Connected to Atlas database "${db.databaseName}" (collections: ${Object.values(
        COLLECTIONS,
      ).join(", ")})`,
    );
    return db;
  } catch (error) {
    logMongoError("[MongoDB] connectToDatabase failed:", error);
    throw error;
  }
}

