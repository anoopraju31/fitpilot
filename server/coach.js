// Shared coach logic, used by the Express dev server (server/index.js)
// and the Vercel serverless function (api/coach.js).
// Provider order: Gemini (GEMINI_API_KEY) -> Claude (ANTHROPIC_API_KEY / `ant auth login`) -> 503 (app uses offline coach)

// First model that works wins; the second is a backup if the first is unavailable or rate-limited.
export const GEMINI_MODELS = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const GEMINI_MODEL = GEMINI_MODELS[0];
export const CLAUDE_MODEL = process.env.CLAUDE_MODEL || "claude-haiku-5-5";

function systemPrompt(ctx = {}) {
  return `You are FitPilot, an upbeat, expert personal trainer inside a mobile fitness app.
Coach the user using their real data below. Be specific (name exercises, sets, reps, kg), practical and encouraging.
Keep replies short for a phone screen: 2-6 sentences or a short bullet list. Use at most one emoji.
If the user reports pain beyond normal soreness, suggest a safer alternative and recommend seeing a professional; never diagnose.

USER PROFILE
${JSON.stringify(ctx.profile ?? {})}

THIS WEEK'S PLAN
${ctx.plan ?? "none"}

RECENT WORKOUTS (newest first)
${ctx.history || "No workouts logged yet."}

TODAY: ${new Date().toDateString()}`;
}

async function askGemini(messages, ctx) {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  let lastErr;
  for (const model of GEMINI_MODELS) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        config: {
          systemInstruction: systemPrompt(ctx),
          maxOutputTokens: 2048,
          // Chat replies don't need deep reasoning: keep thinking minimal so replies come back fast
          thinkingConfig: { thinkingLevel: model.includes("lite") ? "MINIMAL" : "LOW" },
          abortSignal: AbortSignal.timeout(12000), // give up and try the backup model
        },
      });
      if (res.text?.trim()) return { text: res.text.trim(), provider: `Gemini (${model})` };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error("Gemini returned no text");
}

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

/** Returns { status, body } so any HTTP framework can send it. */
export async function handleCoach(reqBody) {
  const { messages = [], context = {} } = reqBody ?? {};
  const clean = (Array.isArray(messages) ? messages : [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!clean.length || clean[clean.length - 1].role !== "user") {
    return { status: 400, body: { error: "Last message must be from the user." } };
  }
  while (clean[0]?.role !== "user") clean.shift(); // both APIs expect a user turn first

  const providers = process.env.GEMINI_API_KEY ? [askGemini, askClaude] : [askClaude];
  const errors = [];
  for (const ask of providers) {
    try {
      const out = await ask(clean, context);
      if (out.text) return { status: 200, body: out };
    } catch (err) {
      errors.push(`${ask.name}: ${String(err.message).slice(0, 200)}`);
    }
  }
  console.warn("[coach] no AI provider available ->", errors.join(" | "));
  return { status: 503, body: { error: "No AI provider available", offline: true } };
}

export function providerLabel() {
  return process.env.GEMINI_API_KEY ? `Gemini (${GEMINI_MODEL})` : `Claude (${CLAUDE_MODEL}) if signed in, else offline`;
}
