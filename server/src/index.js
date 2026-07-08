import express from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync } from "fs";
import { config } from "./config.js";
import router from "./routes/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "CampusOS API" }));
app.use("/api", router);

// fallback 404 for unknown API routes
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// ---- production: serve the built client from the same origin ----
const clientDist = join(__dirname, "..", "..", "client", "dist");
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // SPA fallback — anything not handled above returns index.html
  app.get("*", (_req, res) => res.sendFile(join(clientDist, "index.html")));
  console.log("Serving built client from", clientDist);
}

app.listen(config.port, () => {
  console.log(`CampusOS running on http://localhost:${config.port}`);
});
