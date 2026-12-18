import { Link } from "react-router";
import { byId } from "../data/exercises.js";
import { GUIDES, videoUrl } from "../data/guides.js";

/** A variation is either another exercise id (rendered as a link) or plain text. */
function Variation({ label, value, onNavigate }) {
  if (!value) return null;
  const ex = byId[value];
  return (
    <div className="flex-1 rounded-2xl bg-zinc-800/60 p-3">
      <div className="text-xs text-zinc-400">{label}</div>
      {ex ? (
        <Link to={`/exercises/${ex.id}`} onClick={onNavigate} className="text-sm font-semibold text-accent underline-offset-2 hover:underline">
          {ex.emoji} {ex.name}
        </Link>
      ) : (
        <div className="text-sm font-semibold">{value}</div>
      )}
    </div>
  );
}

/** Full how-to guide for one exercise. Used in the workout guide, the live-workout sheet and /exercises/:id. */
export default function ExerciseGuide({ id, compact = false, onNavigate }) {
  const ex = byId[id];
  const g = GUIDES[id];
  if (!ex || !g) return <p className="text-zinc-400">No guide for this exercise yet.</p>;

  return (
    <div className="space-y-4 text-left">
      {!compact && (
        <div className="flex flex-wrap gap-2">
          {g.muscles.map((m) => (
            <span key={m} className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
              {m}
            </span>
          ))}
        </div>
      )}

      <div>
        <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-400">How to do it</h4>
        <ol className="space-y-2">
          {g.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-zinc-950">{i + 1}</span>
              <span className="text-zinc-200">{s}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-3">
        <h4 className="mb-1 text-sm font-semibold text-red-300">⚠️ Avoid</h4>
        <ul className="space-y-1 text-sm text-zinc-300">
          {g.mistakes.map((m) => (
            <li key={m}>• {m}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl bg-sky-500/5 p-3 text-sm text-zinc-300">
        <span className="font-semibold text-sky-300">🫁 Breathing: </span>
        {g.breathe}
      </div>

      <div className="flex gap-2">
        <Variation label="⬇️ Easier" value={g.easier} onNavigate={onNavigate} />
        <Variation label="⬆️ Harder" value={g.harder} onNavigate={onNavigate} />
      </div>

      <a href={videoUrl(ex.name)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-700 py-3 text-sm font-semibold text-zinc-200 active:scale-[0.98]">
        ▶️ Watch form videos
      </a>
    </div>
  );
}
