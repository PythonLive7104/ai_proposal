import { Link, NavLink } from "react-router-dom";

import { useTheme } from "@/providers/ThemeProvider";

const link =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100";

const active =
  "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-white border border-zinc-200/60 dark:border-zinc-700";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { resolved, theme, setTheme } = useTheme();
  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-zinc-200/80 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="flex h-14 items-center border-b border-zinc-200/80 px-4 text-sm font-semibold tracking-tight dark:border-zinc-800">
        <Link to="/" className="hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
          <span className="text-indigo-600 dark:text-indigo-400">Proposa</span>
          <span className="text-zinc-400">.ai</span>
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
        <NavLink
          to="/app"
          end
          onClick={onNavigate}
          className={({ isActive }) => `${link} ${isActive ? active : ""}`}
        >
          Dashboard
        </NavLink>
        <NavLink
          to="/app/new"
          onClick={onNavigate}
          className={({ isActive }) => `${link} ${isActive ? active : ""}`}
        >
          New proposal
        </NavLink>
        <NavLink
          to="/app/settings"
          onClick={onNavigate}
          className={({ isActive }) => `${link} ${isActive ? active : ""}`}
        >
          Settings
        </NavLink>
      </nav>
      <div className="border-t border-zinc-200/80 p-3 dark:border-zinc-800">
        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">Theme</div>
        <div className="flex gap-1">
          {(["system", "light", "dark"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium capitalize transition-colors ${
                theme === t
                  ? "bg-indigo-600 text-white"
                  : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="mt-2 text-[10px] text-zinc-400">Active: {resolved}</div>
      </div>
    </aside>
  );
}
