import { useState } from "react";

const STEPS = [
  {
    key: "goal",
    title: "What's your main goal?",
    options: [
      { v: "muscle", label: "Build muscle", icon: "💪", sub: "Get stronger & bigger" },
      { v: "fatloss", label: "Lose fat", icon: "🔥", sub: "Burn calories, get lean" },
      { v: "endurance", label: "Endurance", icon: "🏃", sub: "Stamina & conditioning" },
    ],
  },
  {
    key: "level",
    title: "How experienced are you?",
    options: [
      { v: "beginner", label: "Beginner", icon: "🌱", sub: "New or returning to training" },
      { v: "intermediate", label: "Intermediate", icon: "⚡", sub: "Train regularly for 6+ months" },
      { v: "advanced", label: "Advanced", icon: "🏆", sub: "Years of consistent training" },
    ],
  },
  {
    key: "equipment",
    title: "What equipment do you have?",
    options: [
      { v: "none", label: "No equipment", icon: "🏠", sub: "Bodyweight at home" },
      { v: "dumbbells", label: "Dumbbells", icon: "🏋️", sub: "Home with a pair of dumbbells" },
      { v: "gym", label: "Full gym", icon: "🏟️", sub: "Machines, barbells, cables" },
    ],
  },
];

export default function Onboarding({ initial, onDone, onCancel, onDemo }) {
  const [p, setP] = useState(
    initial ?? { name: "", goal: "", level: "", equipment: "", days: 3, minutes: 45, weight: "" }
  );
  const [step, setStep] = useState(0); // 0 = name, 1..3 = choices, 4 = schedule
  const total = STEPS.length + 2;
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const next = () => setStep((s) => s + 1);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-6 pb-8 pt-12 md:my-[6vh] md:min-h-[560px] md:rounded-[2rem] md:border md:border-zinc-800 md:bg-zinc-900/40 md:p-10">
      <div className="mb-8 flex items-center gap-3">
        {step > 0 ? (
          <button onClick={() => setStep(step - 1)} className="text-2xl text-zinc-400">←</button>
        ) : onCancel ? (
          <button onClick={onCancel} className="text-sm text-zinc-400">Cancel</button>
        ) : null}
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full bg-accent transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <div className="flex flex-1 flex-col">
          <div className="mb-2 text-5xl">🏋️</div>
          <h1 className="text-3xl font-bold">
            Welcome to <span className="text-accent">FitPilot</span>
          </h1>
          <p className="mt-2 text-zinc-400">Your AI personal trainer. Let's build a plan made for you. It takes 30 seconds.</p>
          <label className="mt-8 text-sm text-zinc-400">What should I call you?</label>
          <input
            autoFocus
            value={p.name}
            onChange={(e) => set("name", e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && p.name.trim() && next()}
            placeholder="Your name"
            className="mt-2 rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-4 text-lg outline-none focus:border-accent"
          />
          <label className="mt-5 text-sm text-zinc-400">Body weight (kg) – optional, for nutrition tips</label>
          <input
            type="number"
            inputMode="decimal"
            value={p.weight}
            onChange={(e) => set("weight", e.target.value)}
            placeholder="e.g. 70"
            className="mt-2 rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-4 text-lg outline-none focus:border-accent"
          />
          <div className="min-h-6 flex-1" />
          <button disabled={!p.name.trim()} onClick={next} className="btn-primary w-full text-lg">
            Let's go →
          </button>
          {!initial && (
            <button onClick={onDemo} className="btn-ghost mt-3 w-full">
              👀 Just exploring? Try the demo
            </button>
          )}
        </div>
      )}

      {step >= 1 && step <= STEPS.length && (() => {
        const s = STEPS[step - 1];
        return (
          <div className="flex flex-1 flex-col">
            <h2 className="mb-6 text-2xl font-bold">{s.title}</h2>
            <div className="flex flex-col gap-3">
              {s.options.map((o) => (
                <button
                  key={o.v}
                  onClick={() => {
                    set(s.key, o.v);
                    setTimeout(next, 150);
                  }}
                  className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition active:scale-[0.98] ${
                    p[s.key] === o.v ? "border-accent bg-accent/10" : "border-zinc-800 bg-zinc-900"
                  }`}
                >
                  <span className="text-4xl">{o.icon}</span>
                  <span>
                    <span className="block text-lg font-semibold">{o.label}</span>
                    <span className="text-sm text-zinc-400">{o.sub}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {step === total - 1 && (
        <div className="flex flex-1 flex-col">
          <h2 className="mb-6 text-2xl font-bold">Your schedule</h2>
          <p className="mb-3 text-zinc-400">Days per week</p>
          <div className="mb-8 flex gap-2">
            {[2, 3, 4, 5].map((d) => (
              <button
                key={d}
                onClick={() => set("days", d)}
                className={`flex-1 rounded-2xl border py-4 text-xl font-bold ${
                  p.days === d ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 bg-zinc-900"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <p className="mb-3 text-zinc-400">Minutes per session</p>
          <div className="mb-8 flex gap-2">
            {[30, 45, 60].map((m) => (
              <button
                key={m}
                onClick={() => set("minutes", m)}
                className={`flex-1 rounded-2xl border py-4 text-xl font-bold ${
                  p.minutes === m ? "border-accent bg-accent/10 text-accent" : "border-zinc-800 bg-zinc-900"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="min-h-6 flex-1" />
          <button onClick={() => onDone({ ...p, name: p.name.trim() })} className="btn-primary w-full text-lg">
            ✨ Build my plan
          </button>
        </div>
      )}
    </div>
  );
}
