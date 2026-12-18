import { byId } from "../data/exercises.js";

const DAY = 86400000;
const dayKey = (d) => new Date(d).toISOString().slice(0, 10);

/** Total weight x reps of one workout (bodyweight sets count reps only, weighted as 0). */
export function volumeOf(workout) {
  return workout.sets.reduce((sum, s) => sum + (s.weight || 0) * (s.reps || 0), 0);
}

/** Consecutive weeks... no: consecutive days ending today/yesterday with at most 2 rest days between workouts. */
export function streak(history) {
  if (!history.length) return 0;
  const days = [...new Set(history.map((w) => dayKey(w.date)))].sort().reverse();
  const today = dayKey(Date.now());
  // streak = number of workouts in a chain where each gap <= 3 days, and the last one is within 3 days
  if ((new Date(today) - new Date(days[0])) / DAY > 3) return 0;
  let count = 1;
  for (let i = 1; i < days.length; i++) {
    if ((new Date(days[i - 1]) - new Date(days[i])) / DAY <= 3) count++;
    else break;
  }
  return count;
}

export function thisWeek(history) {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7));
  return history.filter((w) => new Date(w.date) >= monday);
}

/** Weekly volume + workout counts for the last n weeks (oldest first). */
export function weeklySeries(history, n = 6) {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7));
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const start = new Date(monday.getTime() - i * 7 * DAY);
    const end = new Date(start.getTime() + 7 * DAY);
    const ws = history.filter((w) => new Date(w.date) >= start && new Date(w.date) < end);
    out.push({
      week: i === 0 ? "This wk" : `${start.getDate()}/${start.getMonth() + 1}`,
      volume: Math.round(ws.reduce((s, w) => s + volumeOf(w), 0)),
      workouts: ws.length,
      minutes: Math.round(ws.reduce((s, w) => s + (w.durationSec || 0), 0) / 60),
    });
  }
  return out;
}

/** Personal records: heaviest weight (or most reps / longest hold) per exercise. */
export function personalRecords(history) {
  const prs = {};
  for (const w of history) {
    for (const s of w.sets) {
      const ex = byId[s.exId];
      if (!ex) continue;
      const score = s.weight ? s.weight : s.seconds ? s.seconds : s.reps;
      const unit = s.weight ? "kg" : s.seconds ? "s" : "reps";
      if (!prs[s.exId] || score > prs[s.exId].score) {
        prs[s.exId] = { name: ex.name, emoji: ex.emoji, score, unit, reps: s.reps, date: w.date };
      }
    }
  }
  return Object.values(prs).sort((a, b) => (b.unit === "kg") - (a.unit === "kg") || b.score - a.score);
}

/** Compact text summary given to the AI coach as context. */
export function historySummary(history, max = 8) {
  return [...history]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, max)
    .map((w) => {
      const perEx = {};
      for (const s of w.sets) {
        const name = byId[s.exId]?.name ?? s.exId;
        const desc = s.seconds ? `${s.seconds}s` : `${s.reps}${s.weight ? `x${s.weight}kg` : ""}`;
        (perEx[name] ??= []).push(desc);
      }
      const ex = Object.entries(perEx).map(([n, d]) => `${n}: ${d.join(", ")}`).join("; ");
      const rpe = w.feeling ? ` (felt: ${w.feeling})` : "";
      return `${dayKey(w.date)} ${w.title}${rpe} – ${ex}`;
    })
    .join("\n");
}
