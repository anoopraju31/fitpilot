# FitPilot: 2-minute demo script

**Before you present**
- [ ] `npm run dev` is running, and the coach answers (ask it one question beforehand to warm it up)
- [ ] Phone on the same Wi-Fi with `http://<laptop-ip>:5173` open, or the laptop on the projector (full desktop layout with sidebar)
- [ ] Start from a clean state: ⚙️ → Reset app

---

### 0:00 The problem (15s)
> "Personal trainers cost $50–100 a session. Most people who train alone have no plan, don't track
> progress, and quit within weeks. FitPilot puts an AI personal trainer in your pocket for free."

### 0:15 Onboarding (20s)
Type your name → **Build muscle** → **Intermediate** → **Dumbbells** → 4 days → **Build my plan**.
> "Five taps, and it builds a weekly split matched to my goal, level and equipment."

*(Short on time? Tap **"Try the demo"** on the welcome screen instead. It loads a sample athlete with
6 weeks of history and starts the guided tour.)*

### 0:35 Home + demo data (10s)
⚙️ → **Load demo data**.
> "Here's what six weeks of training looks like: streak, weekly goal, and today's session."

### 0:45 Live workout (35s): the wow moment
**Start workout** → set reps/weight → **Complete set** → rest timer appears.
> "In the gym you need big buttons. It remembers last session's weight and suggests when to add more,
> the rest timer starts on its own and buzzes when it's done, and the screen stays awake."

Tap **🔄** on an exercise.
> "Machine taken or knee feeling off? Swap to an alternative for the same muscle group."

### 1:20 Progress (15s)
**Progress** tab → switch the chart chips → scroll to personal records.
> "Volume is going up week after week. That's progressive overload, made visible."

### 1:35 AI coach (20s)
**Coach** → tap **"My knee hurts during squats"** (or "I only have 20 minutes today").
> "The coach can see my real plan and my recent workouts, so the advice is about me, not generic.
> It runs on Gemini and falls back to an offline coach, so it works even without internet."

### 1:55 Close (5s)
> "It's an installable web app: add it to your home screen and it's an app. FitPilot: your personal
> trainer, for everyone."

---

### Likely judge questions
- **Where is data stored?** On the device (localStorage). Private by default, no account needed.
- **How is the plan generated?** Rule-based from a 40-exercise library: the split depends on days per week, and sets/reps/rest on the goal. Deterministic, instant, and it works offline.
- **What does the AI see?** Profile, this week's plan and a summary of the last 8 workouts, sent with each question.
- **What's next?** AI-adapted plans based on how each workout felt, wearable sync, form-check videos, social challenges.
