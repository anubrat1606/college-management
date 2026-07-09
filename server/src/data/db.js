import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync, mkdirSync } from "fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "..", "data");

// Data layer speaks Postgres. In production set DATABASE_URL (Neon / Render PG / any
// Postgres) → uses node-postgres. Locally, with no DATABASE_URL, it uses PGlite — an
// embedded Postgres (WASM) persisted to disk — so dev needs no DB server and the SQL
// dialect matches production exactly.
const usingPg = !!process.env.DATABASE_URL;

let backend = null; // { query, exec, tx }

// The app/client use camelCase keys, but Postgres folds unquoted identifiers to
// lowercase. We write camelCase SQL (Postgres lowercases it consistently) and map the
// lowercased result keys back to camelCase here, so the API/JSON stays unchanged.
const CAMEL = [
  "universityId", "collegeId", "departmentId", "passwordHash", "rollNo", "admissionYear",
  "facultyId", "sessionId", "studentId", "courseId", "maxMarks", "examId", "planId",
  "invoiceId", "paidAt", "appliedAt", "dueDate", "maxPoints", "assignmentId", "submittedAt",
  "dueAt", "issuedAt", "returnedAt", "totalCopies", "availableCopies", "hodId", "adminId",
  "avatarFileId", "fileId", "ownerId", "originalName", "storedName", "uploadedAt", "createdAt",
  "actorId", "actorName", "startTime", "endTime", "userId", "userName", "fromDate", "toDate",
  "decidedBy", "expiresAt",
  // query aliases
  "paymentId", "paymentRef", "studentName", "studentRoll", "collegeName", "departmentName",
  "courseTitle", "courseCode", "facultyName", "examName", "submissionId", "submissionText",
  "submissionFileId", "submissionFileName", "fileName", "fullName",
];
const LOWER_TO_CAMEL = Object.fromEntries(CAMEL.map((k) => [k.toLowerCase(), k]));
const remapRow = (row) => {
  if (!row || typeof row !== "object") return row;
  const out = {};
  for (const k in row) out[LOWER_TO_CAMEL[k] || k] = row[k];
  return out;
};

// convert better-sqlite3-style "?" placeholders to Postgres "$1,$2,…"
const toPg = (sql) => { let i = 0; return sql.replace(/\?/g, () => `$${++i}`); };

export async function initDb() {
  if (backend) return;
  if (usingPg) {
    const pg = (await import("pg")).default;
    pg.types.setTypeParser(20, (v) => (v === null ? null : parseInt(v, 10))); // int8 → number
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.PGSSL === "disable" ? false : { rejectUnauthorized: false },
    });
    backend = {
      query: (sql, params) => pool.query(toPg(sql), params),
      exec: (sql) => pool.query(sql),
      tx: async (fn) => {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const q = (sql, ...p) => client.query(toPg(sql), p);
          const r = await fn(q);
          await client.query("COMMIT");
          return r;
        } catch (e) {
          await client.query("ROLLBACK");
          throw e;
        } finally {
          client.release();
        }
      },
    };
  } else {
    mkdirSync(DATA_DIR, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    const pglite = new PGlite(process.env.DB_PATH || join(DATA_DIR, "campus-pg"));
    await pglite.waitReady;
    backend = {
      query: (sql, params) => pglite.query(toPg(sql), params),
      exec: (sql) => pglite.exec(sql),
      tx: (fn) => pglite.transaction((t) => fn((sql, ...p) => t.query(toPg(sql), p))),
    };
  }

  // schema (idempotent) + lightweight column migrations
  await backend.exec(readFileSync(join(__dirname, "schema.sql"), "utf8"));
  for (const alter of [
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatarFileId TEXT",
    "ALTER TABLE submissions ADD COLUMN IF NOT EXISTS fileId TEXT",
    "ALTER TABLE applications ADD COLUMN IF NOT EXISTS documents TEXT",
  ]) await backend.query(alter, []);
}

// convenience helpers (async)
export const all = async (sql, ...params) =>
  (await backend.query(sql, params)).rows.map(remapRow);
export const get = async (sql, ...params) =>
  remapRow((await backend.query(sql, params)).rows[0]);
export const run = async (sql, ...params) => {
  const r = await backend.query(sql, params);
  return { changes: r.rowCount ?? 0, rows: (r.rows || []).map(remapRow) };
};
export const withTx = (fn) => backend.tx(fn);

// true when the DB has no users yet (first boot → needs seeding)
export const isEmpty = async () => (await get("SELECT COUNT(*)::int AS n FROM users")).n === 0;

// wipe every table (used by reset-db / re-seed)
export const wipe = async () => {
  const tables = await all("SELECT tablename AS name FROM pg_tables WHERE schemaname = 'public'");
  await withTx(async (q) => {
    for (const { name } of tables) await q(`DELETE FROM ${name}`);
  });
};
