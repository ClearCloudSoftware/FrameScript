import { drizzle } from "drizzle-orm/better-sqlite3"
import Database from "better-sqlite3"
import * as schema from "./schema"
import { mkdirSync } from "fs"
import { dirname } from "path"

const dbPath = process.env.DATABASE_PATH || "./data/framescript.db"

mkdirSync(dirname(dbPath), { recursive: true })

const globalForDb = globalThis as unknown as {
  sqlite: ReturnType<typeof Database> | undefined
}

const sqlite = globalForDb.sqlite ?? new Database(dbPath)
sqlite.pragma("journal_mode = WAL")
sqlite.pragma("foreign_keys = ON")

if (process.env.NODE_ENV !== "production") {
  globalForDb.sqlite = sqlite
}

export const db = drizzle(sqlite, { schema })
