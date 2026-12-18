import { useEffect, useRef, useState } from "react";
import { byId } from "../data/exercises.js";
import { WEEKDAYS } from "../lib/plan.js";
import { historySummary } from "../lib/stats.js";
import { offlineCoach } from "../lib/coachFallback.js";

const SUGGESTIONS = [
  "What should I focus on this week?",
  "I only have 20 minutes today",
  "My knee hurts during squats",
  "How much protein do I need?",
  "How do I break a plateau?",
];

function planText(plan) {
  return plan
    .map((d) => `${WEEKDAYS[d.weekday]} ${d.title}: ${d.exercises.map((e) => `${byId[e.id].name} ${e.sets}x${e.reps ?? e.seconds + "s"}`).join(", ")}`)
    .join("\n");
}

/** Render **bold** and line breaks / bullets from model output without a markdown lib. */
function Rich({ text }) {
  return text.split("\n").map((line, i) => (
    <p key={i} className={line.trim() === "" ? "h-2" : ""}>
      {line
        .replace(/^\s*[-*]\s+/, "• ")
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, j) => (part.startsWith("**") && part.endsWith("**") ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}
    </p>
  ));
}

export default function Coach({ profile, plan, history, chat, setChat }) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, busy]);

  async function send(text) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...chat, { role: "user", content: q }];
    setChat(next);
    setInput("");
    setBusy(true);
    let reply;
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(25000), // never hang the demo
        body: JSON.stringify({
          messages: next.map(({ role, content }) => ({ role, content })),
          context: { profile, plan: planText(plan), history: historySummary(history) },
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      reply = { role: "assistant", content: data.text, provider: data.provider };
    } catch {
      reply = { role: "assistant", content: offlineCoach(q, { profile, plan, history }), provider: "Offline coach" };
    }
    setChat([...next, reply]);
    setBusy(false);
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-8 sm:px-6 md:pt-10">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">Coach</h1>
          <p className="text-sm text-zinc-400">Knows your plan, history & goals</p>
        </div>
        {chat.length > 0 && (
          <button onClick={() => setChat([])} className="rounded-full bg-zinc-900 px-3 py-2 text-xs text-zinc-400">
            New chat
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3">
        {chat.length === 0 && (
          <div className="card">
            <div className="text-3xl">🤖</div>
            <p className="mt-2">
              Hey {profile.name}! I'm your FitPilot coach. I can see your plan and your last workouts. Ask me anything,
              or tap a suggestion:
            </p>
          </div>
        )}
        {chat.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-3xl md:max-w-[75%] px-4 py-3 text-[15px] leading-relaxed ${
                m.role === "user" ? "rounded-br-md bg-accent text-zinc-950" : "rounded-bl-md bg-zinc-800"
              }`}
            >
              <Rich text={m.content} />
              {m.provider && <div className="mt-1 text-[10px] uppercase tracking-wide text-zinc-500">{m.provider}</div>}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex">
            <div className="rounded-3xl rounded-bl-md bg-zinc-800 px-4 py-3 text-zinc-400">
              <span className="animate-pulse">Coach is typing…</span>
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="sticky bottom-0 -mx-4 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent px-4 pb-4 pt-6 sm:-mx-6 sm:px-6">
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto md:flex-wrap md:overflow-visible">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)} className="chip shrink-0 whitespace-nowrap text-zinc-300">
              {s}
            </button>
          ))}
        </div>
        <form
          data-tour="coach-input"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your coach…"
            className="flex-1 rounded-2xl border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-accent"
          />
          <button disabled={busy || !input.trim()} className="rounded-2xl bg-accent px-5 font-bold text-zinc-950 disabled:opacity-40">
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}
