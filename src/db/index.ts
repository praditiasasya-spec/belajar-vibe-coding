import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

function createDb(pool: mysql.Pool) {
  return drizzle(pool, { schema, mode: "default" });
}

let poolInstance: mysql.Pool | null = null;
let dbInstance: ReturnType<typeof createDb> | null = null;

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured in environment variables");
  }
  return url;
}

export function getPool(): mysql.Pool {
  if (!poolInstance) {
    poolInstance = mysql.createPool(getDatabaseUrl());
  }
  return poolInstance;
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = createDb(getPool());
  }
  return dbInstance;
}

export async function pingDatabase(): Promise<void> {
  await getPool().query("SELECT 1");
}
