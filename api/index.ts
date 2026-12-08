import "dotenv/config";
import { createApp } from "../server.js";
import { initDatabase } from "../server/db/index.js";

let appPromise: ReturnType<typeof createApp> | null = null;
function getApp() {
  if (!appPromise) {
    // Build the Express app immediately. It must never depend on MongoDB being
    // reachable, otherwise a database hiccup turns every API route into a 500.
    appPromise = createApp({ serveFrontend: false }).catch((error) => {
      appPromise = null; // allow retry on next request
      throw error;
    });
  }
  return appPromise;
}

let dbReady: Promise<void> | null = null;
function warmDatabase() {
  if (dbReady) return;
  dbReady = initDatabase().catch((error) => {
    dbReady = null; // allow retry on next request
    console.error(
      "[MongoDB] Init failed (API will still serve safe JSON errors):",
      errorForConsole(error),
    );
  });
}

function sanitizeErrorMessage(message: string): string {
  // Never expose credentials/connection strings in API responses.
  return message
    .replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, "mongodb://<credentials>@")
    .replace(/(MONGODB_URI|password|pwd|user|username)=[^&\s]+/gi, "$1=<redacted>");
}

function errorDetails(error: unknown) {
  const e = error as any;
  const raw =
    error instanceof Error && error.message
      ? error.message
      : typeof error === "string" && error
        ? error
        : "Internal server error";
  return {
    ok: false as const,
    error: {
      name: typeof e?.name === "string" ? e.name : "Error",
      code: typeof e?.code === "string" || typeof e?.code === "number" ? e.code : null,
      message: sanitizeErrorMessage(raw),
    },
  };
}

function errorForConsole(error: unknown) {
  const details = errorDetails(error).error;
  const stack = error instanceof Error ? sanitizeErrorMessage(error.stack ?? "") : undefined;
  return { ...details, stack };
}

export default async function handler(req: any, res: any) {
  // Kick off MongoDB connect/seed in the background so it can never block the
  // HTTP response. Route handlers connect on demand via getCollection().
  warmDatabase();
  try {
    const app = await getApp();
    return app(req, res);
  } catch (error) {
    const payload = errorDetails(error);
    console.error("[API] Serverless handler error:", errorForConsole(error));
    res.status(500);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(payload));
  }
}
