// Vercel serverless function: POST /api/coach
// Set GEMINI_API_KEY in the Vercel project's Environment Variables.
import { handleCoach } from "../server/coach.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { status, body } = await handleCoach(req.body);
  res.status(status).json(body);
}
