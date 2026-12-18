import { available } from "../data/exercises.js";

// Training prescription per goal
const PRESCRIPTION = {
  muscle: { sets: 4, reps: 10, seconds: 40, rest: 90 },
  fatloss: { sets: 3, reps: 15, seconds: 40, rest: 45 },
  endurance: { sets: 3, reps: 20, seconds: 45, rest: 30 },
};

const LEVEL_SET_ADJUST = { beginner: -1, intermediate: 0, advanced: 1 };

// Weekly split by number of training days
const SPLITS = {
  2: [["Full Body A", ["legs", "push", "pull", "core"]], ["Full Body B", ["legs", "pull", "push", "cardio"]]],
  3: [
    ["Full Body A", ["legs", "push", "pull", "core"]],
    ["Full Body B", ["legs", "pull", "push", "cardio"]],
    ["Full Body C", ["legs", "push", "pull", "core"]],
  ],
  4: [
    ["Upper Body", ["push", "pull", "push", "pull"]],
    ["Lower Body", ["legs", "legs", "legs", "core"]],
    ["Upper Body", ["pull", "push", "pull", "push"]],
    ["Lower + Core", ["legs", "legs", "core", "cardio"]],
  ],
  5: [
    ["Push", ["push", "push", "push", "core"]],
    ["Pull", ["pull", "pull", "pull", "core"]],
    ["Legs", ["legs", "legs", "legs", "legs"]],
    ["Upper Body", ["push", "pull", "push", "pull"]],
    ["Conditioning", ["cardio", "legs", "cardio", "core"]],
  ],
};

// Which weekdays to train on (0 = Mon)
const DAY_SLOTS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] };
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Build a weekly plan from a profile.
 * profile: { name, goal, level, days, equipment, minutes }
 * returns: [{ weekday, title, exercises: [{ id, sets, reps?, seconds?, rest }] }]
 */
export function generatePlan(profile) {
  const days = Math.min(5, Math.max(2, Number(profile.days) || 3));
  const rx = PRESCRIPTION[profile.goal] ?? PRESCRIPTION.muscle;
  const sets = Math.max(2, rx.sets + (LEVEL_SET_ADJUST[profile.level] ?? 0));
  const pool = available(profile.equipment);
  // Prefer equipment-based moves first when the user has equipment
  const rank = { gym: 0, dumbbells: 1, none: 2 };
  const byGroup = {};
  for (const e of [...pool].sort((a, b) => rank[a.equipment] - rank[b.equipment])) {
    (byGroup[e.group] ??= []).push(e);
  }
  const cursor = {}; // rotates through each group so days get variety

  // Longer sessions get an extra exercise
  const extra = profile.minutes >= 45 ? ["core"] : [];
  const fatlossFinisher = profile.goal !== "muscle" ? ["cardio"] : [];

  return SPLITS[days].map(([title, groups], i) => {
    const used = new Set();
    const exercises = [...groups, ...extra, ...fatlossFinisher].map((g) => {
      const list = byGroup[g] ?? byGroup.core;
      let ex;
      for (let tries = 0; tries < list.length; tries++) {
        ex = list[(cursor[g] = ((cursor[g] ?? -1) + 1) % list.length)];
        if (!used.has(ex.id)) break;
      }
      used.add(ex.id);
      return ex.mode === "time"
        ? { id: ex.id, sets, seconds: rx.seconds, rest: rx.rest }
        : { id: ex.id, sets, reps: rx.reps, rest: rx.rest };
    });
    // de-duplicate if a group ran out of unique exercises
    const unique = exercises.filter((e, idx) => exercises.findIndex((x) => x.id === e.id) === idx);
    return { weekday: DAY_SLOTS[days][i], title, exercises: unique };
  });
}

/** Today's planned workout, or the next upcoming one. */
export function todaysWorkout(plan) {
  const today = (new Date().getDay() + 6) % 7; // Mon = 0
  const exact = plan.find((d) => d.weekday === today);
  if (exact) return { day: exact, isToday: true };
  const next = plan.find((d) => d.weekday > today) ?? plan[0];
  return { day: next, isToday: false };
}
