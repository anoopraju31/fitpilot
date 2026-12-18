// Exercise library. equipment: "none" | "dumbbells" | "gym"
// group: push | pull | legs | core | cardio
// mode: "reps" (sets x reps, optional weight) | "time" (sets x seconds)
export const EXERCISES = [
  // PUSH
  { id: "pushup", name: "Push-ups", group: "push", equipment: "none", mode: "reps", emoji: "💪", cue: "Body in a straight line, chest to fist-height off the floor." },
  { id: "incline-pushup", name: "Incline Push-ups", group: "push", equipment: "none", mode: "reps", emoji: "💪", cue: "Hands on a bench or table. Easier variation, same tight core." },
  { id: "pike-pushup", name: "Pike Push-ups", group: "push", equipment: "none", mode: "reps", emoji: "🔺", cue: "Hips high, lower your head between your hands. Hits shoulders." },
  { id: "dips-chair", name: "Chair Dips", group: "push", equipment: "none", mode: "reps", emoji: "🪑", cue: "Elbows point back, lower until upper arm is parallel to floor." },
  { id: "db-bench", name: "Dumbbell Floor/Bench Press", group: "push", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🏋️", cue: "Wrists stacked over elbows, lower with control for 2 seconds." },
  { id: "db-shoulder-press", name: "Dumbbell Shoulder Press", group: "push", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🏋️", cue: "Brace your core, press straight up without arching your back." },
  { id: "db-lateral-raise", name: "Lateral Raises", group: "push", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🦅", cue: "Slight bend in elbows, raise to shoulder height, no swinging." },
  { id: "bench-press", name: "Barbell Bench Press", group: "push", equipment: "gym", mode: "reps", weighted: true, emoji: "🏋️", cue: "Shoulder blades pinched, bar touches mid-chest, feet planted." },
  { id: "cable-fly", name: "Cable Chest Fly", group: "push", equipment: "gym", mode: "reps", weighted: true, emoji: "🦋", cue: "Hug a big tree; squeeze your chest at the middle." },
  { id: "tricep-pushdown", name: "Tricep Pushdown", group: "push", equipment: "gym", mode: "reps", weighted: true, emoji: "⬇️", cue: "Elbows pinned to your sides, full lockout at the bottom." },

  // PULL
  { id: "superman", name: "Superman Hold", group: "pull", equipment: "none", mode: "time", emoji: "🦸", cue: "Lift arms and legs, squeeze your glutes and upper back." },
  { id: "towel-row", name: "Doorframe Towel Row", group: "pull", equipment: "none", mode: "reps", emoji: "🚪", cue: "Lean back holding a towel around a sturdy door frame, pull chest in." },
  { id: "reverse-snow-angel", name: "Reverse Snow Angels", group: "pull", equipment: "none", mode: "reps", emoji: "👼", cue: "Face down, sweep arms from hips to overhead, thumbs up." },
  { id: "db-row", name: "One-arm Dumbbell Row", group: "pull", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🚣", cue: "Flat back, pull the dumbbell to your hip pocket." },
  { id: "db-curl", name: "Dumbbell Biceps Curl", group: "pull", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "💪", cue: "Elbows still, squeeze at the top, slow on the way down." },
  { id: "db-rear-fly", name: "Rear Delt Fly", group: "pull", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🦅", cue: "Hinge forward, lead with elbows, squeeze shoulder blades." },
  { id: "lat-pulldown", name: "Lat Pulldown", group: "pull", equipment: "gym", mode: "reps", weighted: true, emoji: "⬇️", cue: "Pull the bar to your upper chest, chest proud, no leaning back." },
  { id: "cable-row", name: "Seated Cable Row", group: "pull", equipment: "gym", mode: "reps", weighted: true, emoji: "🚣", cue: "Sit tall, pull to your belly button, pause for one second." },
  { id: "pullup", name: "Pull-ups (assisted ok)", group: "pull", equipment: "gym", mode: "reps", emoji: "🧗", cue: "Full hang to chin over bar. Use a band or machine if needed." },

  // LEGS
  { id: "squat", name: "Bodyweight Squat", group: "legs", equipment: "none", mode: "reps", emoji: "🦵", cue: "Sit back and down, knees track over toes, chest up." },
  { id: "lunge", name: "Reverse Lunges", group: "legs", equipment: "none", mode: "reps", emoji: "🚶", cue: "Step back, both knees at 90°, push through the front heel." },
  { id: "glute-bridge", name: "Glute Bridge", group: "legs", equipment: "none", mode: "reps", emoji: "🌉", cue: "Drive through heels, squeeze glutes hard at the top." },
  { id: "wall-sit", name: "Wall Sit", group: "legs", equipment: "none", mode: "time", emoji: "🧱", cue: "Thighs parallel to the floor, back flat on the wall." },
  { id: "goblet-squat", name: "Goblet Squat", group: "legs", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🏆", cue: "Hold the dumbbell at your chest, elbows inside knees at the bottom." },
  { id: "db-rdl", name: "Dumbbell Romanian Deadlift", group: "legs", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🏋️", cue: "Soft knees, push hips back, feel the hamstring stretch." },
  { id: "db-split-squat", name: "Dumbbell Split Squat", group: "legs", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🦵", cue: "Torso upright, lower the back knee toward the floor." },
  { id: "back-squat", name: "Barbell Back Squat", group: "legs", equipment: "gym", mode: "reps", weighted: true, emoji: "🏋️", cue: "Brace, break at hips and knees together, hit depth." },
  { id: "leg-press", name: "Leg Press", group: "legs", equipment: "gym", mode: "reps", weighted: true, emoji: "🦿", cue: "Lower until knees reach 90°, never lock out hard." },
  { id: "deadlift", name: "Deadlift", group: "legs", equipment: "gym", mode: "reps", weighted: true, emoji: "🏋️", cue: "Bar over mid-foot, flat back, push the floor away." },

  // CORE
  { id: "plank", name: "Plank", group: "core", equipment: "none", mode: "time", emoji: "🧘", cue: "Elbows under shoulders, squeeze glutes, don't let hips sag." },
  { id: "dead-bug", name: "Dead Bug", group: "core", equipment: "none", mode: "reps", emoji: "🐞", cue: "Lower back glued to floor, extend opposite arm and leg slowly." },
  { id: "bicycle-crunch", name: "Bicycle Crunch", group: "core", equipment: "none", mode: "reps", emoji: "🚲", cue: "Elbow to opposite knee, slow and controlled." },
  { id: "side-plank", name: "Side Plank", group: "core", equipment: "none", mode: "time", emoji: "📐", cue: "Straight line head to feet, hips high." },
  { id: "russian-twist", name: "Russian Twist", group: "core", equipment: "dumbbells", mode: "reps", weighted: true, emoji: "🌀", cue: "Lean back slightly, rotate from the ribs, not just the arms." },

  // CARDIO / CONDITIONING
  { id: "jumping-jacks", name: "Jumping Jacks", group: "cardio", equipment: "none", mode: "time", emoji: "⭐", cue: "Stay light on the balls of your feet." },
  { id: "mountain-climbers", name: "Mountain Climbers", group: "cardio", equipment: "none", mode: "time", emoji: "⛰️", cue: "Hips level, drive knees to chest fast." },
  { id: "burpees", name: "Burpees", group: "cardio", equipment: "none", mode: "reps", emoji: "🔥", cue: "Chest to floor, explode up, soft landing." },
  { id: "high-knees", name: "High Knees", group: "cardio", equipment: "none", mode: "time", emoji: "🏃", cue: "Knees to hip height, pump your arms." },
  { id: "rower", name: "Rowing Machine", group: "cardio", equipment: "gym", mode: "time", emoji: "🚣", cue: "Legs, then hips, then arms. Reverse on the way back." },
];

export const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

const EQUIP_RANK = { none: 0, dumbbells: 1, gym: 2 };

/** Exercises usable with the given equipment level (gym includes dumbbells + bodyweight). */
export function available(equipment) {
  return EXERCISES.filter((e) => EQUIP_RANK[e.equipment] <= EQUIP_RANK[equipment]);
}

/** Find a different exercise from the same muscle group (for "swap" button). */
export function alternativeFor(exId, equipment, excludeIds = []) {
  const ex = byId[exId];
  const pool = available(equipment).filter(
    (e) => e.group === ex.group && e.id !== exId && !excludeIds.includes(e.id)
  );
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}
