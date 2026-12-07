import "dotenv/config";
import { createApp } from "../server";
import { initDatabase } from "../server/db/index";

let dbReady: Promise<void> | null = null;
function ensureDb() {
  if (!dbReady) {
    dbReady = initDatabase().catch((error) => {
      dbReady = null; // allow retry on next request
      console.error("[MongoDB] Init failed:", errorForConsole(error));
      throw error;
    });
  }
  return dbReady;
}

let appPromise: ReturnType<typeof createApp> | null = null;
function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      await ensureDb();
      return createApp({ serveFrontend: false });
    })().catch((error) => {
      appPromise = null; // allow retry on next request
      throw error;
    });
  }
  return appPromise;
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
