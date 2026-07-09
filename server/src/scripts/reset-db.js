// Wipe and re-seed the database with fresh dummy data.
import { initDb } from "../data/db.js";
import { resetDb } from "../data/store.js";

await initDb();
await resetDb();
process.exit(0);
