import { byId } from "../data/exercises.js";

const DAY = 86400000;

// Starting weights (kg) for weighted exercises in the demo history
const START_KG = {
  "db-bench": 14, "db-shoulder-press": 10, "db-lateral-raise": 5, "bench-press": 40, "cable-fly": 10,
  "tricep-pushdown": 15, "db-row": 14, "db-curl": 8, "db-rear-fly": 5, "lat-pulldown": 35, "cable-row": 35,
  "goblet-squat": 16, "db-rdl": 16, "db-split-squat": 10, "back-squat": 50, "leg-press": 80, "deadlift": 60,
  "russian-twist": 6,
};

/** Generate ~6 weeks of realistic, progressing history following the user's plan. */
export function makeDemoHistory(plan) {
  const history = [];
  const now = new Date();
  now.setHours(18, 30, 0, 0);
  const todayIdx = (now.getDay() + 6) % 7;
  const mondayThisWeek = new Date(now.getTime() - todayIdx * DAY);
  const feelings = ["great", "good", "good", "tough", "great"];

  for (let week = 5; week >= 0; week--) {
    for (const day of plan) {
      const date = new Date(mondayThisWeek.getTime() - week * 7 * DAY + day.weekday * DAY);
      if (date >= now) continue; // don't log the future (or today)
      if ((week === 2 || week === 4) && day === plan[plan.length - 1]) continue; // one skipped day = realistic
      const progress = 5 - week; // 0..5, weights go up each week
      const sets = [];
      for (const item of day.exercises) {
        const ex = byId[item.id];
        for (let s = 0; s < item.sets; s++) {
          if (ex.mode === "time") {
            sets.push({ exId: item.id, seconds: item.seconds + progress * 3 });
          } else {
            const base = START_KG[item.id];
            sets.push({
              exId: item.id,
              reps: Math.max(5, item.reps - (s === item.sets - 1 ? 2 : 0) + (base ? 0 : progress)),
              weight: base ? Math.round((base + progress * (base >= 40 ? 2.5 : base >= 10 ? 1 : 0.5)) * 2) / 2 : 0,
            });
          }
        }
      }
      history.push({
        id: `demo-${date.getTime()}`,
        date: date.toISOString(),
        title: day.title,
        durationSec: (38 + Math.round(Math.random() * 15)) * 60,
        feeling: feelings[(week + day.weekday) % feelings.length],
        sets,
      });
    }
  }
  return history;
}
