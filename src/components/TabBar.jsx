import { NavLink } from "react-router";

const TABS = [
  { to: "/", label: "Home", icon: "🏠" },
  { to: "/workouts", label: "Workout", icon: "🏋️" },
  { to: "/progress", label: "Progress", icon: "📈" },
  { to: "/coach", label: "Coach", icon: "🤖" },
];

export default function TabBar({ live }) {
  return (
    <nav data-tour="tabbar" className="safe-bottom absolute bottom-0 left-0 z-20 w-full border-t border-zinc-800 bg-zinc-950/90 backdrop-blur">
      <div className="grid grid-cols-4">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === "/"}
            className={({ isActive }) => `relative flex flex-col items-center gap-1 py-3 text-xs ${isActive ? "text-accent" : "text-zinc-500"}`}
          >
            {({ isActive }) => (
              <>
                <span className={`text-2xl transition ${isActive ? "scale-110" : "grayscale"}`}>{t.icon}</span>
                {t.label}
                {t.to === "/workouts" && live && <span className="absolute right-6 top-2 h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
