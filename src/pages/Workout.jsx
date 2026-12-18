import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import ExerciseGuide from "../components/ExerciseGuide.jsx";
import { byId, alternativeFor } from "../data/exercises.js";
import { WEEKDAYS } from "../lib/plan.js";
import { personalRecords, volumeOf } from "../lib/stats.js";
import Ring from "../components/Ring.jsx";

// ---------- small helpers ----------
function useNow(active = true) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.2);
    });
  } catch {
    /* audio not available */
  }
  navigator.vibrate?.([200, 100, 200]);
}

const fmt = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

function lastWeightFor(history, exId) {
  for (let i = history.length - 1; i >= 0; i--) {
    const s = [...history[i].sets].reverse().find((x) => x.exId === exId && x.weight);
    if (s) return s.weight;
  }
  return 0;
}

function Stepper({ label, value, onChange, step = 1, suffix }) {
  return (
    <div className="flex-1 rounded-3xl bg-zinc-800/60 p-3 text-center">
      <div className="text-xs uppercase tracking-wide text-zinc-400">{label}</div>
      <div className="mt-1 flex items-center justify-between">
        <button onClick={() => onChange(Math.max(0, +(value - step).toFixed(1)))} className="h-12 w-12 rounded-2xl bg-zinc-700 text-2xl active:scale-90">−</button>
        <div className="text-3xl font-bold tabular-nums">
          {value}
          {suffix && <span className="text-base text-zinc-400">{suffix}</span>}
        </div>
        <button onClick={() => onChange(+(value + step).toFixed(1))} className="h-12 w-12 rounded-2xl bg-zinc-700 text-2xl active:scale-90">+</button>
      </div>
    </div>
  );
}

// ---------- main screen ----------
export default function Workout({ profile, plan, history, session, setSession, onStart, onFinish, goProgress }) {
  const [summary, setSummary] = useState(null);

  if (summary) return <Summary summary={summary} onClose={() => setSummary(null)} goProgress={goProgress} />;
  if (!session) return <PickWorkout plan={plan} onStart={onStart} />;
  return (
    <ActiveSession
      profile={profile}
      history={history}
      session={session}
      setSession={setSession}
      onComplete={(feeling) => {
        const workout = {
          id: `w-${Date.now()}`,
          date: new Date().toISOString(),
          title: session.title,
          durationSec: Math.round((Date.now() - session.startedAt) / 1000),
          feeling,
          sets: session.items.flatMap((it) => it.done.map((d) => ({ exId: it.id, ...d }))),
        };
        const before = Object.fromEntries(personalRecords(history).map((p) => [p.name, p.score]));
        const newPRs = personalRecords([workout]).filter((p) => before[p.name] == null || p.score > before[p.name]);
        onFinish(workout);
        setSession(null);
        setSummary({ workout, newPRs: history.length ? newPRs : [] });
      }}
    />
  );
}

function PickWorkout({ plan, onStart }) {
  return (
    <div className="px-4 pt-8 sm:px-6 md:pt-10">
      <h1 className="mb-1 text-3xl font-bold md:text-4xl">Your plan</h1>
      <p className="mb-6 text-zinc-400">Pick any session to start, or open its guide to learn each exercise first.</p>
      <div className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
        {plan.map((d, i) => (
          <div key={i} data-tour={i === 0 ? "plan" : undefined} className="card flex flex-col">
            <div className="flex items-center justify-between">
              <Link to={`/workouts/${i}`} className="flex-1">
                <div className="text-xs font-semibold text-accent">{WEEKDAYS[d.weekday].toUpperCase()}</div>
                <div className="text-xl font-bold">{d.title}</div>
              </Link>
              <button onClick={() => onStart(i)} className="rounded-2xl bg-accent px-5 py-3 font-bold text-zinc-950 active:scale-95">
                ▶ Start
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {d.exercises.map((e) => (
                <Link key={e.id} to={`/exercises/${e.id}`} className="rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300 active:bg-zinc-700">
                  {byId[e.id].emoji} {byId[e.id].name}
                </Link>
              ))}
            </div>
            <div className="flex-1" />
            <Link to={`/workouts/${i}`} className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-zinc-700 py-2.5 text-sm font-semibold text-zinc-200 active:scale-[0.98]">
              📖 Workout guide &amp; warm-up
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActiveSession({ profile, history, session, setSession, onComplete }) {
  const item = session.items[session.exIdx];
  const ex = item ? byId[item.id] : null;
  const [reps, setReps] = useState(0);
  const [weight, setWeight] = useState(0);
  const [rest, setRest] = useState(null); // { endsAt, total }
  const [hold, setHold] = useState(null); // { endsAt, total } for timed exercises
  const [guide, setGuide] = useState(false); // "How to" bottom sheet
  const now = useNow(true);

  // Reset inputs when the exercise changes
  useEffect(() => {
    if (!item) return;
    const prevSet = item.done[item.done.length - 1];
    setReps(prevSet?.reps ?? item.reps ?? 0);
    setWeight(prevSet?.weight ?? lastWeightFor(history, item.id));
    setHold(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session.exIdx, item?.id]);

  // Keep the screen awake during the workout
  useEffect(() => {
    let lock;
    navigator.wakeLock?.request("screen").then((l) => (lock = l)).catch(() => {});
    return () => lock?.release?.();
  }, []);

  // Timers finishing
  const restLeft = rest ? Math.max(0, (rest.endsAt - now) / 1000) : 0;
  const holdLeft = hold ? Math.max(0, (hold.endsAt - now) / 1000) : 0;
  useEffect(() => {
    if (rest && restLeft <= 0) {
      beep();
      setRest(null);
    }
  }, [rest, restLeft]);
  useEffect(() => {
    if (hold && holdLeft <= 0) {
      beep();
      setHold(null);
      logSet({ seconds: hold.total });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hold, holdLeft]);

  const totalSets = session.items.reduce((s, it) => s + it.sets, 0);
  const doneSets = session.items.reduce((s, it) => s + Math.min(it.done.length, it.sets), 0);
  const allDone = session.exIdx >= session.items.length;
  const elapsed = (now - session.startedAt) / 1000;

  function update(fn) {
    setSession((s) => {
      const copy = structuredClone(s);
      fn(copy);
      return copy;
    });
  }

  function logSet(data) {
    const finishedExercise = item.done.length + 1 >= item.sets;
    update((s) => {
      s.items[s.exIdx].done.push(data);
      if (finishedExercise) s.exIdx += 1;
    });
    const isLast = finishedExercise && session.exIdx + 1 >= session.items.length;
    if (!isLast) setRest({ endsAt: Date.now() + item.rest * 1000, total: item.rest });
  }

  function swap() {
    const alt = alternativeFor(item.id, profile.equipment, session.items.map((i) => i.id));
    if (!alt) return alert("No alternative available for this muscle group with your equipment.");
    update((s) => {
      const it = s.items[s.exIdx];
      it.id = alt.id;
      if (alt.mode === "time") {
        it.seconds = it.seconds ?? 40;
        delete it.reps;
      } else {
        it.reps = it.reps ?? 12;
        delete it.seconds;
      }
    });
  }

  const quit = () => confirm("End workout without saving?") && setSession(null);

  // ----- Finished all exercises: ask how it felt -----
  if (allDone) {
    return (
      <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center px-6 pt-16 text-center">
        <div className="text-7xl">🎉</div>
        <h1 className="mt-4 text-3xl font-bold">Workout complete!</h1>
        <p className="mt-2 text-zinc-400">
          {doneSets} sets in {fmt(elapsed)}. How did it feel?
        </p>
        <div className="mt-8 grid w-full grid-cols-2 gap-3">
          {[
            ["easy", "😌 Easy"],
            ["good", "🙂 Good"],
            ["tough", "😤 Tough"],
            ["great", "🔥 Crushed it"],
          ].map(([v, l]) => (
            <button key={v} onClick={() => onComplete(v)} className="btn-ghost text-lg">
              {l}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const nextItem = session.items[session.exIdx + 1];

  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-6 sm:px-6 md:pt-10">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <button onClick={quit} className="rounded-full bg-zinc-900 px-3 py-2 text-sm text-zinc-400">✕ End</button>
        <div className="text-center">
          <div className="text-sm text-zinc-400">{session.title}</div>
          <div className="font-mono text-lg tabular-nums">{fmt(elapsed)}</div>
        </div>
        <div className="w-14 text-right text-sm text-zinc-400">
          {doneSets}/{totalSets}
        </div>
      </div>
      <div className="mb-5 h-2 overflow-hidden rounded-full bg-zinc-800">
        <div className="h-full bg-accent transition-all" style={{ width: `${(doneSets / totalSets) * 100}%` }} />
      </div>

      {/* Current exercise */}
      <div className="card mb-4">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800 text-4xl">{ex.emoji}</div>
          <div className="flex-1">
            <div className="text-xs font-semibold text-accent">
              EXERCISE {session.exIdx + 1} OF {session.items.length}
            </div>
            <h2 className="text-xl font-bold leading-tight sm:text-2xl">{ex.name}</h2>
          </div>
          <button onClick={swap} title="Swap exercise" className="rounded-full bg-zinc-800 p-3 text-lg active:rotate-180 transition">🔄</button>
        </div>
        <p className="mt-3 rounded-2xl bg-zinc-950/60 p-3 text-sm text-zinc-300">💡 {ex.cue}</p>
        <button onClick={() => setGuide(true)} className="mt-2 w-full rounded-2xl border border-zinc-700 py-2.5 text-sm font-semibold text-zinc-200 active:scale-[0.98]">
          📖 How to do it
        </button>

        {/* Set dots */}
        <div className="mt-4 flex items-center gap-2">
          <span className="mr-1 text-sm text-zinc-400">Set {Math.min(item.done.length + 1, item.sets)} of {item.sets}</span>
          {Array.from({ length: item.sets }).map((_, i) => (
            <span key={i} className={`h-3 flex-1 rounded-full ${i < item.done.length ? "bg-accent" : "bg-zinc-700"}`} />
          ))}
        </div>
      </div>

      {/* Input / action */}
      {ex.mode === "time" ? (
        <div className="flex flex-col items-center">
          <Ring value={hold ? holdLeft : item.seconds} max={hold ? hold.total : item.seconds} size={200}>
            <div className="text-5xl font-bold tabular-nums">{Math.ceil(hold ? holdLeft : item.seconds)}</div>
            <div className="text-sm text-zinc-400">seconds</div>
          </Ring>
          <button
            onClick={() =>
              hold ? (setHold(null), logSet({ seconds: Math.round(hold.total - holdLeft) })) : setHold({ endsAt: Date.now() + item.seconds * 1000, total: item.seconds })
            }
            className="btn-primary mt-5 w-full text-xl"
          >
            {hold ? "⏹ Stop & log" : "▶ Start timer"}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 min-[400px]:flex-row">
            <Stepper label="Reps" value={reps} onChange={setReps} />
            {ex.weighted && <Stepper label="Weight" value={weight} onChange={setWeight} step={2.5} suffix="kg" />}
          </div>
          {ex.weighted && item.done.length === 0 && lastWeightFor(history, item.id) > 0 && (
            <p className="mt-2 text-center text-xs text-zinc-500">Last time: {lastWeightFor(history, item.id)} kg. Hit all reps? Add 2.5 kg 💪</p>
          )}
          <button onClick={() => logSet({ reps, weight: ex.weighted ? weight : 0 })} className="btn-primary mt-4 w-full text-xl">
            ✓ Complete set
          </button>
        </>
      )}

      <button
        onClick={() => update((s) => { s.exIdx += 1; })}
        className="mt-3 w-full py-2 text-sm text-zinc-500"
      >
        Skip exercise →
      </button>

      {nextItem && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-zinc-800 p-3 text-sm text-zinc-400">
          <span>Up next:</span>
          <span className="text-lg">{byId[nextItem.id].emoji}</span>
          <span className="text-zinc-200">{byId[nextItem.id].name}</span>
        </div>
      )}

      {/* "How to" bottom sheet */}
      {guide && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/70 md:items-center md:justify-center md:p-6" onClick={() => setGuide(false)}>
          <div className="max-h-[85%] w-full overflow-y-auto rounded-t-[2rem] border-t border-zinc-700 bg-zinc-900 p-5 pb-8 md:max-w-lg md:rounded-[2rem] md:border" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-zinc-700 md:hidden" />
            <div className="mb-4 flex items-center gap-3">
              <span className="text-4xl">{ex.emoji}</span>
              <h3 className="flex-1 text-xl font-bold">{ex.name}</h3>
              <button onClick={() => setGuide(false)} className="rounded-full bg-zinc-800 px-3 py-2 text-sm">✕</button>
            </div>
            <ExerciseGuide id={ex.id} onNavigate={() => setGuide(false)} />
            <button onClick={() => setGuide(false)} className="btn-primary mt-4 w-full">Got it, back to my set</button>
          </div>
        </div>
      )}

      {/* Rest overlay */}
      {rest && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-zinc-950/95 px-6 backdrop-blur">
          <div className="mb-6 text-sm font-semibold tracking-widest text-accent">REST</div>
          <Ring value={restLeft} max={rest.total} size={240}>
            <div className="text-6xl font-bold tabular-nums">{fmt(Math.ceil(restLeft))}</div>
          </Ring>
          <p className="mt-6 text-zinc-400">
            Next: <span className="text-zinc-100">{byId[session.items[session.exIdx]?.id]?.name}</span>
          </p>
          <div className="mt-8 flex w-full max-w-sm gap-3">
            <button onClick={() => setRest((r) => ({ ...r, endsAt: r.endsAt + 15000, total: r.total + 15 }))} className="btn-ghost flex-1">
              +15s
            </button>
            <button onClick={() => setRest(null)} className="btn-primary flex-1">
              Skip rest
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Summary({ summary, onClose, goProgress }) {
  const { workout, newPRs } = summary;
  const vol = useMemo(() => volumeOf(workout), [workout]);
  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-12 text-center sm:px-6">
      <div className="text-7xl">🏆</div>
      <h1 className="mt-3 text-3xl font-bold">Nice work!</h1>
      <p className="text-zinc-400">{workout.title} saved</p>
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="card">
          <div className="text-2xl font-bold">{fmt(workout.durationSec)}</div>
          <div className="text-xs text-zinc-400">time</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold">{workout.sets.length}</div>
          <div className="text-xs text-zinc-400">sets</div>
        </div>
        <div className="card">
          <div className="text-2xl font-bold">{vol.toLocaleString()}</div>
          <div className="text-xs text-zinc-400">kg volume</div>
        </div>
      </div>
      {newPRs.length > 0 && (
        <div className="card mt-4 border-accent/40 text-left">
          <div className="mb-2 font-semibold text-accent">🎖️ New personal records!</div>
          {newPRs.map((p) => (
            <div key={p.name} className="flex justify-between py-1 text-sm">
              <span>{p.emoji} {p.name}</span>
              <span className="font-bold">{p.score} {p.unit}</span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-6 flex gap-3">
        <button onClick={onClose} className="btn-ghost flex-1">Done</button>
        <button onClick={() => { onClose(); goProgress(); }} className="btn-primary flex-1">See progress</button>
      </div>
    </div>
  );
}
