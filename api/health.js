import { providerLabel } from "../server/coach.js";

export default function handler(_req, res) {
  res.json({ ok: true, coach: providerLabel() });
}
