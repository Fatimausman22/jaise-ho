import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { SQLITE_MIGRATION_SQL } from "./sqlite-schema";

let dbInstance: DatabaseSync | null = null;
let initializedPath: string | null = null;

function resolveDbPath(): string {
  const configured =
    process.env.SQLITE_DB_PATH ||
    (process.env.VERCEL === "1" ? "/tmp/jaise-ho.db" : "./data/jaise-ho.db");
  if (configured === ":memory:") return ":memory:";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

export function getDb(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (dbInstance && initializedPath === targetPath) {
    return dbInstance;
  }

  if (targetPath !== ":memory:") {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SQLITE_MIGRATION_SQL);

  dbInstance = db;
  initializedPath = targetPath;
  return db;
}

export function resetDbForTests(): void {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
  }
  dbInstance = null;
  initializedPath = null;
}

/**
 * Normalize rows returned by node:sqlite (which uses null-prototype objects)
 * into plain JS objects safe for Next.js RSC serialization.
 */
export function normalizeRow<T>(row: unknown): T | null {
  if (!row || typeof row !== "object") return null;
  return { ...(row as Record<string, unknown>) } as T;
}

export function normalizeRows<T>(rows: unknown[]): T[] {
  return rows.map((r) => ({ ...(r as Record<string, unknown>) }) as T);
}

/**
 * Execute a callback inside a SQLite transaction (BEGIN IMMEDIATE ... COMMIT / ROLLBACK).
 */
export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn(db);
    db.exec("COMMIT");
    return result;
  } catch (err) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // ignore rollback errors
    }
    throw err;
  }
}
