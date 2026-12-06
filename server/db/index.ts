import { COLLECTIONS, connectToDatabase, getDb } from "./connection";
import { seedDatabase } from "./seed";

export * from "./connection";
export * from "./seed";
export { hashPassword, verifyPassword } from "./auth";

let initPromise: Promise<void> | undefined;

/**
 * Initialise MongoDB once per process: connect, verify, create indexes and
 * seed the SMART PRINCE STORE data idempotently.
 */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await connectToDatabase();
      await seedDatabase();
    })().catch((error) => {
      initPromise = undefined;
      throw error;
    });
  }
  return initPromise;
}

export async function logActivity(
  action: string,
  entityType: string,
  entityId?: string,
  details?: Record<string, unknown>,
): Promise<void> {
  try {
    const db = await getDb();
    await db.collection(COLLECTIONS.activityLogs).insertOne({
      action,
      entityType,
      entityId: entityId ?? null,
      details: details ?? {},
      createdAt: new Date(),
    });
  } catch (error) {
    console.error("[MongoDB] Failed to write activity log:", error);
  }
}
