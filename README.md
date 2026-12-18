# FitPilot: your AI personal trainer 🏋️

A mobile-first, installable web app: answer 5 quick questions, get a personalised weekly plan,
train with a guided live workout (set logging, rest timer, exercise swaps), track progress and
PRs, and chat with an AI coach that knows your plan and history.

## Run it

```bash
npm install
cp .env.example .env        # then put your GEMINI_API_KEY in .env (optional)
npm run dev                 # web on :5173, coach API on :8787
```

Open http://localhost:5173. On your phone (same Wi-Fi), open `http://<laptop-ip>:5173`.

No key? The coach falls back to a built-in offline coach, so the app always works.

Production / single port: `npm start` builds the app and serves everything from http://localhost:8787.

## Features
- **Onboarding**: goal, level, equipment, days/week, session length
- **Plan generator**: 40-exercise library, splits for 2-5 days, sets/reps/rest per goal
- **Live workout**: big tap targets, reps/weight steppers, auto rest timer with sound + vibration,
  timed holds, 🔄 swap exercise, screen stays awake, survives page refresh
- **Progress**: weekly volume/workouts/minutes chart, personal records, workout log
- **AI coach**: Gemini or Claude with full context of your profile, plan and recent workouts
- **PWA**: "Add to Home Screen" for a full-screen app experience
- **Demo mode**: ⚙️ → *Load demo data* fills 6 weeks of realistic progressing history

## Tech
React 19 + Vite · Tailwind CSS v4 · Recharts · vite-plugin-pwa · Express · `@google/genai` / `@anthropic-ai/sdk` · localStorage

## Files
- `src/data/exercises.js`: exercise library
- `src/lib/plan.js`: plan generator
- `src/lib/stats.js`: streaks, volume, PRs
- `src/screens/*`: Onboarding, Home, Workout, Progress, Coach
- `server/index.js`: coach API (Gemini → Claude → offline)
