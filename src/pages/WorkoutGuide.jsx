import { useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { byId } from "../data/exercises.js";
import { GUIDES, warmupFor } from "../data/guides.js";
import { WEEKDAYS } from "../lib/plan.js";
import ExerciseGuide from "../components/ExerciseGuide.jsx";

/** Rough session length: ~3 s per rep (or the hold time) plus rest between sets, plus a 5-min warm-up. */
function estimateMinutes(day) {
  const sec = day.exercises.reduce((sum, e) => sum + e.sets * ((e.seconds ?? e.reps * 3) + e.rest), 0);
  return Math.round(sec / 60) + 5;
}

/** /workouts/:day: preview and guide for one workout of the plan. */
export default function WorkoutGuide({ plan, session, onStart }) {
  const { day: dayParam } = useParams();
  const dayIdx = Number(dayParam);
  const day = plan[dayIdx];
  const [open, setOpen] = useState(null); // which exercise guide is expanded
  if (!day) return <Navigate to="/workouts" replace />;

  const groups = [...new Set(day.exercises.map((e) => byId[e.id].group))];
  const muscles = [...new Set(day.exercises.flatMap((e) => GUIDES[e.id]?.muscles ?? []))].slice(0, 8);

  return (
    <div className="px-4 pt-6 sm:px-6 md:pt-10">
      <Link to="/workouts" className="mb-4 inline-block rounded-full bg-zinc-900 px-3 py-2 text-sm text-zinc-400">
        ← Plan
      </Link>
      <div className="text-xs font-semibold text-accent">{WEEKDAYS[day.weekday].toUpperCase()} · WORKOUT GUIDE</div>
      <h1 className="text-3xl font-bold md:text-4xl">{day.title}</h1>
      <p className="mt-1 text-sm text-zinc-400">
        ⏱️ ~{estimateMinutes(day)} min · {day.exercises.length} exercises · {day.exercises.reduce((s, e) => s + e.sets, 0)} sets
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {muscles.map((m) => (
          <span key={m} className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
            {m}
          </span>
        ))}
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-start lg:gap-6">
      {/* Left column (lg): warm-up + tips */}
      <aside className="lg:sticky lg:top-6">
      {/* Warm-up */}
      <div className="card mt-5">
        <h2 className="mb-2 font-semibold">🔥 Warm-up (5 min)</h2>
        <ul className="space-y-1.5 text-sm text-zinc-300">
          {warmupFor(groups).map((w) => (
            <li key={w}>• {w}</li>
          ))}
        </ul>
      </div>

      <div className="hidden lg:block">
      <div className="card mt-4 text-sm text-zinc-300">
        <h2 className="mb-1 font-semibold">💡 Coach's tips</h2>
        <p>
          Leave 1–2 reps in the tank on each set. When you finish every set at the top of the rep range with good form, add
          weight next time. Finish with 3–5 minutes of light stretching.
        </p>
      </div>
      </div>
      </aside>

      <section>
      {/* Exercises with expandable guides */}
      <h2 className="mb-2 mt-6 font-semibold lg:mt-5">Exercises</h2>
      <div className="space-y-3">
        {day.exercises.map((e, i) => {
          const ex = byId[e.id];
          const isOpen = open === e.id;
          return (
            <div key={e.id} className="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900">
              <button onClick={() => setOpen(isOpen ? null : e.id)} className="flex w-full items-center gap-3 p-4 text-left" aria-expanded={isOpen}>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-800 text-2xl">{ex.emoji}</span>
                <span className="flex-1">
                  <span className="block text-xs text-zinc-500">{i + 1}.</span>
                  <span className="block font-semibold leading-tight">{ex.name}</span>
                  <span className="text-xs text-zinc-400">
                    {e.sets} × {e.reps ?? `${e.seconds}s`} · rest {e.rest}s
                  </span>
                </span>
                <span className={`text-sm text-accent transition ${isOpen ? "rotate-180" : ""}`}>▼</span>
              </button>
              {isOpen && (
                <div className="border-t border-zinc-800 p-4">
                  <ExerciseGuide id={e.id} />
                  <Link to={`/exercises/${e.id}`} className="mt-3 block text-center text-xs text-zinc-500 underline">
                    Open full page
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>


      <div className="lg:hidden">
      <div className="card mt-5 text-sm text-zinc-300">
        <h2 className="mb-1 font-semibold">💡 Coach's tips</h2>
        <p>
          Leave 1–2 reps in the tank on each set. When you finish every set at the top of the rep range with good form, add
          weight next time. Finish with 3–5 minutes of light stretching.
        </p>
      </div>
      </div>
      </section>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-4 sm:-mx-6 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent px-4 pb-4 pt-6 sm:px-6 md:flex md:justify-end">
        {session ? (
          <Link to="/workouts" className="btn-primary block w-full text-center text-lg md:w-auto md:px-10">
            Resume current workout →
          </Link>
        ) : (
          <button onClick={() => onStart(dayIdx)} className="btn-primary w-full text-lg md:w-auto md:px-10">
            ▶ Start this workout
          </button>
        )}
      </div>
    </div>
  );
}
