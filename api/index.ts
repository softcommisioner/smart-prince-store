import "dotenv/config";
import type { Request, Response } from "express";
import { createApp } from "../server";
import { initDatabase } from "../server/db/index";

const dbReady = initDatabase().catch((error) => {
  console.error("[MongoDB] Init failed:", error instanceof Error ? error.message : error);
  throw error;
});

const appPromise = (async () => {
  await dbReady;
  return createApp({ serveFrontend: false });
})();

export default async function handler(req: Request, res: Response) {
  const app = await appPromise;
  return app(req, res);
}
