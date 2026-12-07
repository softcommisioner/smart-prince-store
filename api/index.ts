import "dotenv/config";
import { createApp } from "../server";
import { initDatabase } from "../server/db/index";

let dbReady: Promise<void> | null = null;
function ensureDb() {
  if (!dbReady) {
    dbReady = initDatabase().catch((error) => {
      dbReady = null; // allow retry on next request
      console.error("[MongoDB] Init failed:", error instanceof Error ? error.message : error);
      throw error;
    });
  }
  return dbReady;
}

let appPromise: Promise<ReturnType<typeof createApp>> | null = null;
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

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  try { return JSON.stringify(error); } catch { return "Internal server error"; }
}

export default async function handler(req: any, res: any) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (error) {
    const message = errorMessage(error);
    console.error("[API] Serverless handler error:", message);
    res.status(500);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, error: message }));
  }
}
