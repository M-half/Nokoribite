import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/nokoribite";

export const isDatabaseConfigured = Boolean(
  process.env.DATABASE_URL &&
    !connectionString.includes("npg_dummy") &&
    !connectionString.includes("ep-cool-forest-123456")
);

const isNeonServerless =
  connectionString.includes("neon.tech") || process.env.DB_DRIVER === "neon-http";

function createDb(): PostgresJsDatabase<typeof schema> {
  if (isNeonServerless) {
    const sql = neon(connectionString);
    return drizzleNeon(sql, { schema }) as unknown as PostgresJsDatabase<typeof schema>;
  }

  const client = postgres(connectionString, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  return drizzlePostgres(client, { schema });
}

export const db = createDb();
export * from "./schema";
