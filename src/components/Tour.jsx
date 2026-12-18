import { useEffect, useLayoutEffect, useState } from "react";

// Each step switches to a tab and spotlights an element marked with data-tour="...".
// Steps whose element isn't on screen (e.g. no PRs yet) are skipped automatically.
export const TOUR_STEPS = [
  { path: "/", target: null, title: "Welcome to FitPilot 👋", text: "Take a 30-second tour of your new AI personal trainer. You can replay it any time from ⚙️ settings." },
  { path: "/", target: "stats", title: "Your stats at a glance", text: "Your streak, this week's sessions against your goal, and total workouts. Train at least every 3 days to keep the 🔥 streak alive." },
  { path: "/", target: "week", title: "This week", text: "Dashed circles are planned training days. They fill green ✓ when you finish a workout." },
  { path: "/", target: "today", title: "Today's workout", text: "Your plan was built from your goal, level and equipment. Tap Start workout for a guided session." },
  { path: "/workouts", target: "plan", title: "Guided workouts", text: "Pick any session. In workout mode you log reps and weight, a rest timer starts on its own (with sound and vibration), and 🔄 swaps an exercise if a machine is taken or something hurts." },
  { path: "/progress", target: "chart", title: "Track your progress", text: "Weekly volume, workouts and minutes. Switch metrics with the chips above the chart." },
  { path: "/progress", target: "prs", title: "Personal records 🎖️", text: "Your best lift for every exercise. FitPilot celebrates each new PR when you finish a workout." },
  { path: "/coach", target: "coach-input", title: "Your AI coach 🤖", text: "Ask anything: a 20-minute workout, swaps for a sore knee, protein targets. The coach can see your plan and recent workouts, so its answers are about you." },
  { path: "/", target: "tabbar", title: "You're all set! 🚀", text: "Install FitPilot as an app: on your phone use Add to Home Screen, on a computer click the install icon in the address bar. Now go crush today's workout 💪" },
];

const PAD = 8;
const TIP_W = 380;

/** The visible element for a tour target (the tab bar and sidebar share one name). */
function findTarget(name) {
  return [...document.querySelectorAll(`[data-tour="${name}"]`)].find((el) => el.getClientRects().length > 0) ?? null;
}

export default function Tour({ go, onClose }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1); // 1 = forward, -1 = back (used when skipping missing steps)
  const [rect, setRect] = useState(null); // spotlight box, relative to the app frame
  const [ready, setReady] = useState(false);
  const step = TOUR_STEPS[i];

  // Switch tab, find the element, scroll it into view, then measure it
  useLayoutEffect(() => {
    setReady(false);
    go(step.path);
    if (!step.target) {
      setRect(null);
      setReady(true);
      return;
    }
    let cancelled = false;
    const t1 = setTimeout(() => {
      const el = findTarget(step.target);
      if (!el) {
        // Element not present (e.g. no PRs yet): skip this step
        if (!cancelled) setI((n) => Math.max(0, Math.min(n + dir, TOUR_STEPS.length - 1)));
        return;
      }
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      setTimeout(() => {
        if (!cancelled) {
          measure(el);
          setReady(true);
        }
      }, 400);
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t1);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  function measure(el) {
    const frame = document.querySelector(".app-frame").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    // Clamp the spotlight to the visible frame
    const top = Math.max(4, r.top - frame.top - PAD);
    const bottom = Math.min(frame.height - 4, r.bottom - frame.top + PAD);
    setRect({ top, left: r.left - frame.left - PAD, width: r.width + PAD * 2, height: bottom - top, frameH: frame.height, frameW: frame.width });
  }

  useEffect(() => {
    const onResize = () => {
      const el = step.target && findTarget(step.target);
      if (el) measure(el);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [step]);

  const last = i === TOUR_STEPS.length - 1;
  const finish = () => {
    go("/");
    onClose();
  };

  // Tooltip goes below the spotlight if there's room, else above, else pinned above the tab bar
  const TIP_H = 230;
  let tipStyle = { top: "50%", transform: "translateY(-50%)" };
  if (rect) {
    const spaceBelow = rect.frameH - (rect.top + rect.height) - 90; // keep clear of the tab bar
    if (spaceBelow > TIP_H) tipStyle = { top: rect.top + rect.height + 12 };
    else if (rect.top > TIP_H) tipStyle = { bottom: rect.frameH - rect.top + 12 };
    else tipStyle = { bottom: 96 };
  }
  // Wide screens: a fixed-width card next to the spotlight instead of full width
  const wide = typeof window !== "undefined" && window.innerWidth >= 768;
  if (wide) {
    const frameW = rect?.frameW ?? window.innerWidth;
    if (!rect) tipStyle = { ...tipStyle, left: "50%", transform: "translate(-50%, -50%)" };
    else if (rect.height > rect.frameH * 0.6) {
      // tall target such as the sidebar: put the card beside it, vertically centred
      tipStyle = { top: "50%", transform: "translateY(-50%)", left: Math.min(rect.left + rect.width + 16, frameW - TIP_W - 16) };
    } else tipStyle = { ...tipStyle, left: Math.max(16, Math.min(rect.left, frameW - TIP_W - 16)) };
  }

  return (
    <div className="absolute inset-0 z-50" role="dialog" aria-label="App tour">
      {/* Dim layer + spotlight cut-out (big box-shadow trick) */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-3xl ring-2 ring-accent transition-all duration-300"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: "0 0 0 9999px rgba(0,0,0,0.78)" }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/80" />
      )}
      {/* Block taps on the app underneath */}
      <div className="absolute inset-0" />

      <div
        className={`absolute left-4 right-4 rounded-3xl md:right-auto md:w-[380px] border border-zinc-700 bg-zinc-900 p-5 shadow-2xl transition-opacity duration-200 ${ready ? "opacity-100" : "opacity-0"}`}
        style={tipStyle}
      >
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-semibold text-accent">
            {i + 1} / {TOUR_STEPS.length}
          </span>
          {!last && (
            <button onClick={finish} className="text-xs text-zinc-500">
              Skip tour
            </button>
          )}
        </div>
        <h3 className="text-lg font-bold">{step.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-zinc-300">{step.text}</p>
        <div className="mt-4 flex gap-2">
          {i > 0 && (
            <button onClick={() => (setDir(-1), setI(i - 1))} className="btn-ghost flex-1 !py-3">
              Back
            </button>
          )}
          <button onClick={() => (last ? finish() : (setDir(1), setI(i + 1)))} className="btn-primary flex-1 !py-3">
            {last ? "Let's train 💪" : i === 0 ? "Show me →" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}
