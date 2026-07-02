import express from "express";
import cors from "cors";
import { config } from "./config.js";
import router from "./routes/index.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "CampusOS API" }));
app.use("/api", router);

// fallback 404 for unknown API routes
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

app.listen(config.port, () => {
  console.log(`CampusOS API running on http://localhost:${config.port}`);
});
