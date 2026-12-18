import { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { useStored, clearAll } from "./lib/storage.js";
import { generatePlan } from "./lib/plan.js";
import { makeDemoHistory } from "./lib/demoData.js";
import Tour from "./components/Tour.jsx";
import TabBar, { SideNav } from "./components/TabBar.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Home from "./pages/Home.jsx";
import Workout from "./pages/Workout.jsx";
import Progress from "./pages/Progress.jsx";
import Coach from "./pages/Coach.jsx";
import WorkoutGuide from "./pages/WorkoutGuide.jsx";
import ExercisePage from "./pages/ExercisePage.jsx";

// URL map
//   /welcome        onboarding (new users)
//   /profile/edit   edit profile & rebuild plan
//   /               home
//   /workouts       plan list + live workout session
//   /workouts/:day  workout guide: warm-up + how-to for every exercise
//   /exercises/:id  how-to guide for one exercise
//   /progress       charts, PRs, history
//   /coach          AI coach chat

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // New page starts at the top (the <main> element is the scroll container)
  useEffect(() => {
    document.querySelector("main")?.scrollTo(0, 0);
  }, [pathname]);
  const [profile, setProfile] = useStored("profile", null);
  const [plan, setPlan] = useStored("plan", []);
  const [history, setHistory] = useStored("history", []);
  const [session, setSession] = useStored("session", null); // in-progress workout survives refresh
  const [chat, setChat] = useStored("chat", []);
  const [tour, setTour] = useState(false);

  // "Try the demo": a ready-made athlete with 6 weeks of history, then the guided tour
  const startDemo = () => {
    const demoProfile = { name: "Alex", goal: "muscle", level: "intermediate", equipment: "dumbbells", days: 4, minutes: 45, weight: "75" };
    const demoPlan = generatePlan(demoProfile);
    setProfile(demoProfile);
    setPlan(demoPlan);
    setHistory(makeDemoHistory(demoPlan));
    setChat([]);
    setSession(null);
    navigate("/");
    setTour(true);
  };

  const saveProfile = (p, { firstTime }) => {
    setProfile(p);
    setPlan(generatePlan(p));
    navigate("/");
    if (firstTime) setTour(true); // first-time users get the tour
  };

  const startWorkout = (dayIdx) => {
    const day = plan[dayIdx];
    setSession({
      title: day.title,
      startedAt: Date.now(),
      exIdx: 0,
      items: day.exercises.map((e) => ({ ...e, done: [] })),
    });
    navigate("/workouts");
  };

  const shared = { profile, plan, history };

  return (
    <Routes>
      {/* Onboarding pages (no tab bar) */}
      <Route
        path="/welcome"
        element={
          profile ? (
            <Navigate to="/" replace />
          ) : (
            <div className="app-frame overflow-y-auto">
              <Onboarding onDone={(p) => saveProfile(p, { firstTime: true })} onDemo={startDemo} />
            </div>
          )
        }
      />
      <Route
        path="/profile/edit"
        element={
          !profile ? (
            <Navigate to="/welcome" replace />
          ) : (
            <div className="app-frame overflow-y-auto">
              <Onboarding initial={profile} onDone={(p) => saveProfile(p, { firstTime: false })} onCancel={() => navigate("/")} />
            </div>
          )
        }
      />

      {/* Main app pages (with tab bar); everything here requires a profile */}
      <Route
        element={
          !profile ? (
            <Navigate to="/welcome" replace />
          ) : (
            <div className="app-frame flex flex-col md:flex-row">
              <SideNav live={!!session} name={profile.name} />
              <main className="min-h-0 flex-1 overflow-y-auto pb-28 md:pb-12">
                <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col lg:px-4">
                  <Outlet />
                </div>
              </main>
              <TabBar live={!!session} />
              {tour && <Tour go={(path) => navigate(path)} onClose={() => setTour(false)} />}
            </div>
          )
        }
      >
        <Route
          index
          element={
            <Home
              {...shared}
              session={session}
              onStart={startWorkout}
              onResume={() => navigate("/workouts")}
              onEditProfile={() => navigate("/profile/edit")}
              onTour={() => setTour(true)}
              onDemo={startDemo}
              setHistory={setHistory}
              onReset={() => {
                clearAll();
                location.assign("/welcome");
              }}
              goCoach={() => navigate("/coach")}
            />
          }
        />
        <Route
          path="workouts"
          element={
            <Workout
              {...shared}
              session={session}
              setSession={setSession}
              onStart={startWorkout}
              onFinish={(w) => setHistory((h) => [...h, w])}
              goProgress={() => navigate("/progress")}
            />
          }
        />
        <Route path="workouts/:day" element={<WorkoutGuide plan={plan} session={session} onStart={startWorkout} />} />
        <Route path="exercises/:id" element={<ExercisePage />} />
        <Route path="progress" element={<Progress history={history} />} />
        <Route path="coach" element={<Coach {...shared} chat={chat} setChat={setChat} />} />
      </Route>

      {/* Unknown URLs go home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
