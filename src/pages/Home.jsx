import { useState } from "react";
import { Link } from "react-router";
import { byId } from "../data/exercises.js";
import { WEEKDAYS, todaysWorkout } from "../lib/plan.js";
import { streak, thisWeek } from "../lib/stats.js";
import { makeDemoHistory } from "../lib/demoData.js";

const GOAL_LABEL = { muscle: "Build muscle", fatloss: "Lose fat", endurance: "Endurance" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function Home({ profile, plan, history, session, onStart, onResume, onEditProfile, onTour, onDemo, setHistory, onReset, goCoach }) {
  const [menu, setMenu] = useState(false);
  const { day, isToday } = todaysWorkout(plan);
  const dayIdx = plan.indexOf(day);
  const week = thisWeek(history);
  const doneDays = new Set(week.map((w) => (new Date(w.date).getDay() + 6) % 7));
  const todayIdx = (new Date().getDay() + 6) % 7;
  const s = streak(history);
  const doneToday = doneDays.has(todayIdx);

  return (
    <div className="px-4 pt-8 sm:px-6 md:pt-10">
      <header className="mb-6 flex items-start justify-between">
        <div>
          <p className="text-zinc-400">{greeting()},</p>
          <h1 className="text-3xl font-bold md:text-4xl">{profile.name} 👋</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {GOAL_LABEL[profile.goal]} · {profile.days}x/week · {profile.equipment === "none" ? "bodyweight" : profile.equipment}
          </p>
        </div>
        <button onClick={() => setMenu(!menu)} aria-label="Settings" className="rounded-full bg-zinc-900 p-3 text-xl hover:bg-zinc-800">⚙️</button>
      </header>

      {menu && (
        <div className="card mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <button className="btn-ghost text-left" onClick={() => (setMenu(false), onTour())}>🎓 Replay app tour</button>
          <button className="btn-ghost text-left" onClick={() => (setMenu(false), onDemo())}>🎬 Demo mode (sample athlete + tour)</button>
          <button className="btn-ghost text-left" onClick={onEditProfile}>✏️ Edit profile & rebuild plan</button>
          <button
            className="btn-ghost text-left"
            onClick={() => {
              setHistory(makeDemoHistory(plan));
              setMenu(false);
            }}
          >
            🧪 Load demo data (6 weeks)
          </button>
          <button className="btn-ghost text-left text-red-400" onClick={() => confirm("Erase all data?") && onReset()}>
            🗑️ Reset app
          </button>
        </div>
      )}

      {/* Stats row */}
      <div data-tour="stats" className="mb-4 grid grid-cols-3 gap-2 sm:gap-3 md:mb-5 md:gap-4">
        <div className="card text-center">
          <div className="text-xl font-bold sm:text-2xl md:text-3xl">🔥 {s}</div>
          <div className="text-xs text-zinc-400 md:text-sm">streak</div>
        </div>
        <div className="card text-center">
          <div className="text-xl font-bold sm:text-2xl md:text-3xl">{week.length}/{plan.length}</div>
          <div className="text-xs text-zinc-400 md:text-sm">this week</div>
        </div>
        <div className="card text-center">
          <div className="text-xl font-bold sm:text-2xl md:text-3xl">{history.length}</div>
          <div className="text-xs text-zinc-400 md:text-sm">total</div>
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-[1.35fr_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-5">
      {/* Week strip */}
      <div data-tour="week" className="card order-1 mb-4 flex justify-between lg:col-start-2 lg:row-start-1 lg:mb-5 lg:self-start">
        {WEEKDAYS.map((d, i) => {
          const planned = plan.some((p) => p.weekday === i);
          const done = doneDays.has(i);
          return (
            <div key={d} className="flex flex-col items-center gap-2">
              <span className={`text-xs ${i === todayIdx ? "font-bold text-accent" : "text-zinc-500"}`}>{d}</span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm sm:h-9 sm:w-9 ${
                  done
                    ? "bg-accent text-zinc-950"
                    : planned
                    ? "border-2 border-dashed border-zinc-600"
                    : "bg-zinc-800/50 text-zinc-600"
                } ${i === todayIdx && !done ? "ring-2 ring-accent" : ""}`}
              >
                {done ? "✓" : planned ? "" : "·"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Today's workout */}
      {session ? (
        <button data-tour="today" onClick={onResume} className="order-2 mb-4 w-full rounded-3xl bg-accent p-5 text-left text-zinc-950 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="text-sm font-semibold opacity-70">IN PROGRESS</div>
          <div className="text-xl font-bold sm:text-2xl md:text-3xl">{session.title}</div>
          <div className="mt-2 font-semibold">Resume workout →</div>
        </button>
      ) : (
        <div data-tour="today" className="order-2 mb-4 overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="p-5">
            <div className="text-sm font-semibold text-accent">
              {doneToday ? "✅ DONE TODAY, GREAT WORK" : isToday ? "TODAY'S WORKOUT" : `NEXT UP · ${WEEKDAYS[day.weekday].toUpperCase()}`}
            </div>
            <div className="mt-1 text-2xl font-bold md:text-3xl">{day.title}</div>
            <div className="text-sm text-zinc-400">
              {day.exercises.length} exercises · ~{profile.minutes} min ·{" "}
              <Link to={`/workouts/${dayIdx}`} className="text-accent underline-offset-2 hover:underline">
                📖 View guide
              </Link>
            </div>
            <ul className="mt-4 space-y-2">
              {day.exercises.map((e) => (
                <li key={e.id} className="flex items-center gap-3 text-sm">
                  <span className="text-xl">{byId[e.id].emoji}</span>
                  <span className="flex-1">{byId[e.id].name}</span>
                  <span className="text-zinc-500">
                    {e.sets} × {e.reps ?? `${e.seconds}s`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <button onClick={() => onStart(dayIdx)} className="w-full bg-accent py-4 text-lg font-bold text-zinc-950 hover:brightness-110">
            ▶ Start workout
          </button>
        </div>
      )}

      <button onClick={goCoach} className="card order-3 flex w-full items-center gap-4 text-left hover:border-zinc-700 lg:col-start-2 lg:row-start-2 lg:self-start">
        <span className="text-3xl">🤖</span>
        <span className="flex-1">
          <span className="block font-semibold">Ask your AI coach</span>
          <span className="text-sm text-zinc-400">"I only have 20 min today, what should I do?"</span>
        </span>
        <span className="text-zinc-500">→</span>
      </button>
      </div>
    </div>
  );
}
