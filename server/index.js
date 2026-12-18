// FitPilot coach API.
// Provider is picked automatically:
//   1. GEMINI_API_KEY set           -> Google Gemini
//   2. Anthropic credentials found  -> Claude (ANTHROPIC_API_KEY or `ant auth login`)
//   3. neither                      -> 503, and the app uses its built-in offline coach
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = process.env.PORT || 8787;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

const app = express();
app.use(express.json({ limit: "200kb" }));

function systemPrompt(ctx = {}) {
  return `You are FitPilot, an upbeat, expert personal trainer inside a mobile fitness app.
Coach the user using their real data below. Be specific (name exercises, sets, reps, kg), practical and encouraging.
Keep replies short for a phone screen: 2-6 sentences or a short bullet list. Use at most one emoji.
If the user reports pain beyond normal soreness, suggest a safer alternative and recommend seeing a professional; never diagnose.

USER PROFILE
${JSON.stringify(ctx.profile ?? {}, null, 0)}

THIS WEEK'S PLAN
${ctx.plan ?? "none"}

RECENT WORKOUTS (newest first)
${ctx.history || "No workouts logged yet."}

TODAY: ${new Date().toDateString()}`;
}

// ---------- Gemini ----------
async function askGemini(messages, ctx) {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const res = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    config: { systemInstruction: systemPrompt(ctx), maxOutputTokens: 2048 },
  });
  return { text: res.text?.trim(), provider: `Gemini (${GEMINI_MODEL})` };
}

// ---------- Claude ----------
async function askClaude(messages, ctx) {
  const { default: Anthropic } = await import("@anthropic-ai/sdk");
  const client = new Anthropic(); // picks up ANTHROPIC_API_KEY or an `ant auth login` profile
  const res = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4000,
    output_config: { effort: "low" }, // chat replies: fast + cheap
    system: systemPrompt(ctx),
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  if (res.stop_reason === "refusal") {
    return { text: "I can't help with that one, but ask me anything about your training!", provider: "Claude" };
  }
  const text = res.content.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim();
  return { text, provider: `Claude (${CLAUDE_MODEL})` };
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, provider: process.env.GEMINI_API_KEY ? "gemini" : "claude-or-offline" });
});

app.post("/api/coach", async (req, res) => {
  const { messages = [], context = {} } = req.body ?? {};
  const clean = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-12);
  if (!clean.length || clean[clean.length - 1].role !== "user") {
    return res.status(400).json({ error: "Last message must be from the user." });
  }
  // Both APIs expect the conversation to start with a user turn
  while (clean[0]?.role !== "user") clean.shift();

  const providers = process.env.GEMINI_API_KEY ? [askGemini, askClaude] : [askClaude];
  const errors = [];
  for (const ask of providers) {
    try {
      const out = await ask(clean, context);
      if (out.text) return res.json(out);
    } catch (err) {
      errors.push(`${ask.name}: ${err.message?.slice(0, 200)}`);
    }
  }
  console.warn("[coach] no AI provider available ->", errors.join(" | "));
  res.status(503).json({ error: "No AI provider available", offline: true });
});

// In production, serve the built app from the same port (handy for phone demos)
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "dist");
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => {
  const p = process.env.GEMINI_API_KEY ? `Gemini (${GEMINI_MODEL})` : `Claude (${CLAUDE_MODEL}) if signed in, else offline`;
  console.log(`FitPilot API on http://localhost:${PORT}  ·  coach: ${p}`);
});
