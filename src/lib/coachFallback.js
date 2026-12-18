import { byId } from "../data/exercises.js";
import { streak, thisWeek, personalRecords } from "./stats.js";

/** Rule-based coach used when no AI provider is reachable. Uses the user's real data. */
export function offlineCoach(question, { profile, plan, history }) {
  const q = question.toLowerCase();
  const name = profile?.name || "there";
  const done = thisWeek(history).length;
  const target = plan?.length || 3;
  const s = streak(history);
  const last = [...history].sort((a, b) => new Date(b.date) - new Date(a.date))[0];

  if (/(pain|hurt|injur|sore|knee|back|shoulder)/.test(q)) {
    return "Sorry to hear that. Sharp or joint pain means stop that movement today. Swap it using the 🔄 button in workout mode for a lower-impact option, keep the rest of the session light, and see a physio if it lasts more than a few days. Normal muscle soreness is fine: a walk and some stretching helps.";
  }
  if (/(eat|diet|protein|food|calori|meal|nutrition)/.test(q)) {
    const kg = Number(profile?.weight) || 70;
    const protein = Math.round(kg * (profile?.goal === "muscle" ? 2 : 1.6));
    const tip =
      profile?.goal === "fatloss"
        ? "Aim for a small calorie deficit (~300-500 kcal/day) and lots of veggies."
        : profile?.goal === "muscle"
        ? "Eat in a slight surplus (~200-300 kcal/day) and spread protein over 3-4 meals."
        : "Prioritise carbs around your sessions for energy.";
    return `Target about ${protein} g of protein a day (based on ${kg} kg). ${tip} Drink 2-3 L of water, more on training days. 🥗`;
  }
  if (/(tired|rest|recover|sleep|skip|motivat|lazy)/.test(q)) {
    return s >= 4
      ? `You've stacked ${s} sessions in a row, which is great work, ${name}. A rest or mobility day now will make you stronger. Aim for 7-9 hours of sleep tonight.`
      : `Low-energy days happen. Commit to just the first 10 minutes of today's workout. Most of the time you'll finish it. If you still feel drained, do a 20-minute walk instead and come back tomorrow.`;
  }
  if (/(progress|plateau|stuck|heavier|stronger|improv)/.test(q)) {
    const pr = personalRecords(history).find((p) => p.unit === "kg");
    return `Use progressive overload: when you hit the top of your rep range on all sets, add 2-2.5 kg next time.${
      pr ? ` Your best ${pr.name} is ${pr.score} kg, so try ${pr.score + 2} kg for the same reps next session.` : ""
    } Also check sleep and protein; they're usually the hidden plateau.`;
  }
  if (/(today|what should|workout|plan|next)/.test(q)) {
    const next = plan?.[0];
    const names = next?.exercises.map((e) => byId[e.id]?.name).join(", ");
    return `You've done ${done}/${target} workouts this week. ${
      done >= target ? "Weekly goal hit 🎉 so keep today light: mobility or a walk." : `Next up: ${next?.title}: ${names}. Warm up 5 minutes first.`
    }`;
  }
  return `Here's your snapshot, ${name}: ${done}/${target} workouts this week, a ${s}-session streak${
    last ? `, and your last session was ${last.title}` : ""
  }. Ask me about your plan, nutrition, recovery, pain or breaking a plateau!`;
}
