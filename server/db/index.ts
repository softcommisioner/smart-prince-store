import { COLLECTIONS, connectToDatabase, getDb } from "./connection.js";
import { seedDatabase } from "./seed.js";

export * from "./connection.js";
export * from "./seed.js";
export { hashPassword, verifyPassword } from "./auth.js";

let initPromise: Promise<void> | undefined;

/**
 * Initialise MongoDB once per process: connect, verify, create indexes and
 * seed the SMART PRINCE STORE data idempotently.
 */
export function initDatabase(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await connectToDatabase();
      try {
        await seedDatabase();
      } catch (error) {
        // Seeding is best-effort. Existing data should still be served even if
        // a write is rejected (e.g. limited serverless DB permissions).
        console.error(
          "[MongoDB] Seed failed (continuing with existing data):",
          error instanceof Error ? error.message : error,
        );
      }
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
