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

## Deploy (Vercel)
`api/coach.js` runs as a serverless function and reuses `server/coach.js`.
1. `npx vercel` (first run asks you to log in and link a project)
2. Add `GEMINI_API_KEY` in the Vercel project's Settings → Environment Variables, then `npx vercel --prod`

## Pages (React Router)
| URL | Page |
|---|---|
| `/welcome` | Onboarding (new users; "Try the demo") |
| `/` | Home: stats, week strip, today's workout |
| `/workouts` | Plan list + live workout session |
| `/workouts/:day` | Workout guide: time estimate, muscles, warm-up, how-to for each exercise |
| `/exercises/:id` | Exercise guide, e.g. `/exercises/pushup` |
| `/progress` | Charts, personal records, workout log |
| `/coach` | AI coach chat |
| `/profile/edit` | Edit profile & rebuild plan |

Deep links work in dev (Vite), `npm start` (Express fallback) and on Vercel (`vercel.json` rewrite).

## Features
- **Onboarding**: goal, level, equipment, days/week, session length
- **Plan generator**: 40-exercise library, splits for 2-5 days, sets/reps/rest per goal
- **Live workout**: big tap targets, reps/weight steppers, auto rest timer with sound + vibration,
  timed holds, 🔄 swap exercise, screen stays awake, survives page refresh
- **Guides**: how-to for all 39 exercises (steps, mistakes, breathing, easier/harder variations, form videos),
  a warm-up per workout, and a "📖 How to" sheet during live workouts
- **Progress**: weekly volume/workouts/minutes chart, personal records, workout log
- **AI coach**: Gemini or Claude with full context of your profile, plan and recent workouts
- **Responsive**: bottom tab bar on phones (down to 320px), sidebar + multi-column layouts on tablets and desktops
- **PWA**: "Add to Home Screen" for a full-screen app experience
- **Try the demo**: one tap on the welcome screen loads a sample athlete with 6 weeks of history
- **Guided tour**: 9-step spotlight walkthrough of every tab (runs after onboarding; replay from ⚙️)
- **Demo data**: ⚙️ → *Load demo data* fills 6 weeks of realistic progressing history for your own profile

See [DEMO.md](DEMO.md) for the 2-minute pitch and demo script.

## Tech
React 19 + Vite · React Router · Tailwind CSS v4 · Recharts · vite-plugin-pwa · Express · `@google/genai` / `@anthropic-ai/sdk` · localStorage

## Files
- `src/data/exercises.js`: exercise library
- `src/data/guides.js`: exercise how-to guides + warm-ups
- `src/lib/plan.js`: plan generator
- `src/lib/stats.js`: streaks, volume, PRs
- `src/pages/*`: Onboarding, Home, Workout, Progress, Coach
- `server/index.js`: coach API (Gemini → Claude → offline)
