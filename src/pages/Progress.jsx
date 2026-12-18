import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { weeklySeries, personalRecords, volumeOf, streak } from "../lib/stats.js";

const METRICS = {
  volume: { label: "Volume (kg)", color: "#a3e635" },
  workouts: { label: "Workouts", color: "#38bdf8" },
  minutes: { label: "Minutes", color: "#f472b6" },
};
const FEEL = { easy: "😌", good: "🙂", tough: "😤", great: "🔥" };

export default function Progress({ history }) {
  const [metric, setMetric] = useState("volume");
  const series = weeklySeries(history, 6);
  const prs = personalRecords(history);
  const totalVol = history.reduce((s, w) => s + volumeOf(w), 0);
  const totalMin = Math.round(history.reduce((s, w) => s + (w.durationSec || 0), 0) / 60);
  const recent = [...history].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  if (!history.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 pt-32 text-center">
        <div className="text-6xl">📈</div>
        <h1 className="mt-4 text-2xl font-bold">No workouts yet</h1>
        <p className="mt-2 text-zinc-400">Finish your first workout to start tracking progress. (Tip: ⚙️ on Home → Load demo data)</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-8 sm:px-6 md:pt-10">
      <h1 className="mb-5 text-3xl font-bold md:text-4xl">Progress</h1>

      <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3 md:gap-4">
        <div className="card">
          <div className="text-xl font-bold">{(totalVol / 1000).toFixed(1)}t</div>
          <div className="text-xs text-zinc-400">lifted</div>
        </div>
        <div className="card">
          <div className="text-xl font-bold">{Math.round(totalMin / 60 * 10) / 10}h</div>
          <div className="text-xs text-zinc-400">trained</div>
        </div>
        <div className="card">
          <div className="text-xl font-bold">🔥 {streak(history)}</div>
          <div className="text-xs text-zinc-400">streak</div>
        </div>
      </div>

      <div data-tour="chart" className="card mb-4">
        <div className="mb-3 flex gap-2">
          {Object.entries(METRICS).map(([k, m]) => (
            <button key={k} onClick={() => setMetric(k)} className={`chip text-xs ${metric === k ? "chip-on" : "text-zinc-400"}`}>
              {m.label}
            </button>
          ))}
        </div>
        <div className="h-48 sm:h-56 md:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#27272a" />
              <XAxis dataKey="week" tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#71717a", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "#27272a" }}
                contentStyle={{ background: "#18181b", border: "1px solid #3f3f46", borderRadius: 12 }}
                labelStyle={{ color: "#a1a1aa" }}
              />
              <Bar dataKey={metric} name={METRICS[metric].label} fill={METRICS[metric].color} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="md:grid md:grid-cols-2 md:items-start md:gap-4">
      {prs.length > 0 && (
        <div data-tour="prs" className="card mb-4">
          <h2 className="mb-2 font-semibold">🎖️ Personal records</h2>
          {prs.slice(0, 6).map((p) => (
            <div key={p.name} className="flex items-center justify-between border-b border-zinc-800 py-2 text-sm last:border-0">
              <span>{p.emoji} {p.name}</span>
              <span className="font-bold text-accent">
                {p.score} {p.unit}
                {p.unit === "kg" && <span className="font-normal text-zinc-500"> × {p.reps}</span>}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <h2 className="mb-2 font-semibold">Recent workouts</h2>
        {recent.map((w) => (
          <div key={w.id} className="flex items-center gap-3 border-b border-zinc-800 py-3 last:border-0">
            <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl bg-zinc-800 text-xs leading-tight">
              <span className="font-bold">{new Date(w.date).getDate()}</span>
              <span className="text-zinc-400">{new Date(w.date).toLocaleString("en", { month: "short" })}</span>
            </div>
            <div className="flex-1">
              <div className="font-semibold">{w.title}</div>
              <div className="text-xs text-zinc-400">
                {w.sets.length} sets · {Math.round(w.durationSec / 60)} min · {volumeOf(w).toLocaleString()} kg
              </div>
            </div>
            <span className="text-xl">{FEEL[w.feeling] ?? ""}</span>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
