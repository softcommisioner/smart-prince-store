import "dotenv/config";
import type { Request, Response } from "express";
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

export default async function handler(req: Request, res: Response) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal server error";
    console.error("[API] Serverless handler error:", message);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ error: "Service temporarily unavailable. Please try again.", detail: process.env.NODE_ENV === "production" ? undefined : message }));
  }
}
