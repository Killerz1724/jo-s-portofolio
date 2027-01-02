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

export function getDatabaseUrl(): string | null {
  const raw =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_PRISMA_URL;

  if (!raw) return null;

  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  return cleaned || null;
}

export function hasDatabaseUrl(): boolean {
  return Boolean(getDatabaseUrl());
}

export function formatSafeDbError(error: unknown): string {
  let code: string | null = null;
  let message = "Database connection failed.";

  if (error && typeof error === "object") {
    if ("code" in error && typeof error.code === "string") {
      code = error.code;
    } else if (
      "cause" in error &&
      error.cause &&
      typeof error.cause === "object" &&
      "code" in error.cause &&
      typeof error.cause.code === "string"
    ) {
      code = error.cause.code;
    }

    if ("message" in error && typeof error.message === "string" && error.message.trim()) {
      message = error.message.trim();
    } else if (
      "cause" in error &&
      error.cause &&
      typeof error.cause === "object" &&
      "message" in error.cause &&
      typeof error.cause.message === "string" &&
      error.cause.message.trim()
    ) {
      message = error.cause.message.trim();
    }
  } else if (typeof error === "string" && error.trim()) {
    message = error.trim();
  }

  const scrubbed = message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgresql://[redacted]");
  return code ? `${code}: ${scrubbed}` : scrubbed;
}

export function getPool(): Pool | null {
  const connectionString = getDatabaseUrl();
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
