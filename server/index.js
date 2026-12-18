// FitPilot API server for local dev and `npm start` (single-port production).
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleCoach, providerLabel } from "./coach.js";

const PORT = process.env.PORT || 8787;
const app = express();
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, coach: providerLabel() }));

app.post("/api/coach", async (req, res) => {
  const { status, body } = await handleCoach(req.body);
  res.status(status).json(body);
});

// Serve the built app from the same port if it exists (handy for phone demos)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => console.log(`FitPilot API on http://localhost:${PORT}  ·  coach: ${providerLabel()}`));
