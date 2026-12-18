import { useState } from "react";
import { useStored, clearAll } from "./lib/storage.js";
import { generatePlan } from "./lib/plan.js";
import Onboarding from "./screens/Onboarding.jsx";
import Home from "./screens/Home.jsx";
import Workout from "./screens/Workout.jsx";
import Progress from "./screens/Progress.jsx";
import Coach from "./screens/Coach.jsx";
import TabBar from "./components/TabBar.jsx";

export default function App() {
  const [profile, setProfile] = useStored("profile", null);
  const [plan, setPlan] = useStored("plan", []);
  const [history, setHistory] = useStored("history", []);
  const [session, setSession] = useStored("session", null); // in-progress workout survives refresh
  const [chat, setChat] = useStored("chat", []);
  const [tab, setTab] = useState(session ? "workout" : "home");
  const [editing, setEditing] = useState(false);

  if (!profile || editing) {
    return (
      <div className="app-frame">
        <Onboarding
          initial={profile}
          onDone={(p) => {
            setProfile(p);
            setPlan(generatePlan(p));
            setEditing(false);
            setTab("home");
          }}
          onCancel={profile ? () => setEditing(false) : null}
        />
      </div>
    );
  }

  const startWorkout = (dayIdx) => {
    const day = plan[dayIdx];
    setSession({
      title: day.title,
      startedAt: Date.now(),
      exIdx: 0,
      items: day.exercises.map((e) => ({ ...e, done: [] })),
    });
    setTab("workout");
  };

  const shared = { profile, plan, history };

  return (
    <div className="app-frame flex flex-col">
      <main className="min-h-0 flex-1 overflow-y-auto pb-28">
        {tab === "home" && (
          <Home
            {...shared}
            session={session}
            onStart={startWorkout}
            onResume={() => setTab("workout")}
            onEditProfile={() => setEditing(true)}
            setHistory={setHistory}
            onReset={() => {
              clearAll();
              location.reload();
            }}
            goCoach={() => setTab("coach")}
          />
        )}
        {tab === "workout" && (
          <Workout
            {...shared}
            session={session}
            setSession={setSession}
            onStart={startWorkout}
            onFinish={(w) => setHistory((h) => [...h, w])}
            goProgress={() => setTab("progress")}
          />
        )}
        {tab === "progress" && <Progress history={history} />}
        {tab === "coach" && <Coach {...shared} chat={chat} setChat={setChat} />}
      </main>
      <TabBar tab={tab} setTab={setTab} live={!!session} />
    </div>
  );
}
