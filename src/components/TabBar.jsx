import { NavLink } from "react-router";

export const TABS = [
  { to: "/", label: "Home", icon: "🏠" },
  { to: "/workouts", label: "Workout", icon: "🏋️" },
  { to: "/progress", label: "Progress", icon: "📈" },
  { to: "/coach", label: "Coach", icon: "🤖" },
];

/** Bottom tab bar: phones and small tablets only (hidden from md up, where SideNav takes over). */
export default function TabBar({ live }) {
  return (
    <nav data-tour="tabbar" className="safe-bottom absolute bottom-0 left-0 z-20 w-full border-t border-zinc-800 bg-zinc-950/90 backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-4">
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
                {t.to === "/workouts" && live && <span className="absolute right-1/4 top-2 h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

/** Sidebar navigation for tablets and desktops (md and up). Collapses to icons on md, full labels on lg. */
export function SideNav({ live, name }) {
  return (
    <nav data-tour="tabbar" className="hidden h-full shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 px-3 py-6 md:flex md:w-20 lg:w-60">
      <div className="mb-8 flex items-center gap-3 px-2">
        <img src="/icon.svg" alt="" className="h-10 w-10 rounded-xl" />
        <span className="hidden text-xl font-bold lg:inline">
          Fit<span className="text-accent">Pilot</span>
        </span>
      </div>
      <div className="flex flex-col gap-1">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === "/"}
            title={t.label}
            className={({ isActive }) =>
              `relative flex items-center gap-3 rounded-2xl px-3 py-3 font-medium transition md:justify-center lg:justify-start ${
                isActive ? "bg-accent/15 text-accent" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`text-2xl ${isActive ? "" : "grayscale"}`}>{t.icon}</span>
                <span className="hidden lg:inline">{t.label}</span>
                {t.to === "/workouts" && live && <span className="absolute right-3 top-3 h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />}
              </>
            )}
          </NavLink>
        ))}
      </div>
      <div className="flex-1" />
      {name && (
        <div className="flex items-center gap-3 rounded-2xl bg-zinc-900 p-2 md:justify-center lg:justify-start">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-zinc-950">{name[0]?.toUpperCase()}</span>
          <span className="hidden truncate text-sm lg:inline">{name}</span>
        </div>
      )}
    </nav>
  );
}
