import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type GlobalDbCache = {
  pool?: Pool;
  db?: NodePgDatabase<typeof schema>;
};

const globalForDb = globalThis as typeof globalThis & {
  __joPortfolioDb?: GlobalDbCache;
};

const cache: GlobalDbCache = globalForDb.__joPortfolioDb ?? {};
globalForDb.__joPortfolioDb = cache;

export function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  if (!cache.pool) {
    const pool = new Pool({
      connectionString,
      max: process.env.VERCEL ? 5 : 10,
      connectionTimeoutMillis: 10_000,
    });
    pool.on("error", () => {
      // Prevent unhandled error events from idle connection drops during DB restarts.
    });
    cache.pool = pool;
  }

  return cache.pool;
}

export function getDb(): NodePgDatabase<typeof schema> | null {
  const pool = getPool();
  if (!pool) return null;

  if (!cache.db) {
    cache.db = drizzle(pool, { schema });
  }

  return cache.db;
}
