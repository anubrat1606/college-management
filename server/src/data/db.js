import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync, mkdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "..", "data");
const DB_PATH = process.env.DB_PATH || join(DATA_DIR, "campus.db");

mkdirSync(DATA_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// apply schema (idempotent)
const schema = readFileSync(join(__dirname, "schema.sql"), "utf8");
db.exec(schema);

// convenience helpers
export const all = (sql, ...params) => db.prepare(sql).all(...params);
export const get = (sql, ...params) => db.prepare(sql).get(...params);
export const run = (sql, ...params) => db.prepare(sql).run(...params);

// true when the DB has no users yet (first boot -> needs seeding)
export const isEmpty = () => get("SELECT COUNT(*) AS n FROM users").n === 0;

// wipe every table (used by reset-db / re-seed)
export const wipe = () => {
  const tables = all("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  const tx = db.transaction(() => {
    for (const { name } of tables) db.exec(`DELETE FROM ${name}`);
  });
  tx();
};
