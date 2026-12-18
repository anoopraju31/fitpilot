import { Navigate, useNavigate, useParams } from "react-router";
import { byId } from "../data/exercises.js";
import ExerciseGuide from "../components/ExerciseGuide.jsx";

/** /exercises/:id: standalone guide for one exercise (shareable link). */
export default function ExercisePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ex = byId[id];
  if (!ex) return <Navigate to="/workouts" replace />;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 sm:px-6 md:pt-10">
      <button onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/workouts"))} className="mb-4 rounded-full bg-zinc-900 px-3 py-2 text-sm text-zinc-400">
        ← Back
      </button>
      <div className="mb-4 flex items-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-zinc-900 text-5xl">{ex.emoji}</div>
        <div>
          <div className="text-xs font-semibold uppercase text-accent">
            {ex.group} · {ex.equipment === "none" ? "bodyweight" : ex.equipment}
          </div>
          <h1 className="text-2xl font-bold leading-tight">{ex.name}</h1>
        </div>
      </div>
      <p className="mb-4 rounded-2xl bg-zinc-900 p-3 text-sm text-zinc-300">💡 {ex.cue}</p>
      <ExerciseGuide id={ex.id} />
    </div>
  );
}
