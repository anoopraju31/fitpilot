const TABS = [
  { id: "home", label: "Home", icon: "🏠" },
  { id: "workout", label: "Workout", icon: "🏋️" },
  { id: "progress", label: "Progress", icon: "📈" },
  { id: "coach", label: "Coach", icon: "🤖" },
];

export default function TabBar({ tab, setTab, live }) {
  return (
    <nav className="safe-bottom absolute bottom-0 left-0 z-20 w-full border-t border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="grid grid-cols-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative flex flex-col items-center gap-1 py-3 text-xs ${
              tab === t.id ? "text-accent" : "text-zinc-500"
            }`}
          >
            <span className={`text-2xl transition ${tab === t.id ? "scale-110" : "grayscale"}`}>{t.icon}</span>
            {t.label}
            {t.id === "workout" && live && (
              <span className="absolute right-6 top-2 h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
