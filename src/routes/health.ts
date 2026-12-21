import { Elysia } from "elysia";
import { pingDatabase } from "../db";

export const healthRoutes = new Elysia({ prefix: "/health" })
  .get("/", () => ({
    status: "ok",
    timestamp: new Date().toISOString(),
  }))
  .get("/db", async ({ set }) => {
    try {
      await pingDatabase();
      return {
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      set.status = 503;
      return {
        status: "error",
        database: "disconnected",
        message:
          error instanceof Error ? error.message : "Database connection failed",
        timestamp: new Date().toISOString(),
      };
    }
  });
