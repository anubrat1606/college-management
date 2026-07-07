import { useState } from "react";
import { NavLink, useNavigate, Outlet } from "react-router-dom";
import { GraduationCap, Sun, Moon, LogOut, Menu, X } from "lucide-react";
import { useAuth, HOME_BY_ROLE } from "../../context/AuthContext.jsx";
import { useTheme } from "../../lib/useTheme.js";
import { NAV } from "../../config/nav.js";
import { initials, roleLabel } from "../../lib/format.js";
import { avatarUrl } from "../../lib/uploads.js";
import { Badge } from "../ui/index.jsx";
import NotificationBell from "./NotificationBell.jsx";

export default function DashboardShell() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = NAV[user.role] || [];

  const scope =
    user.role === "university"
      ? "All Colleges"
      : user.departmentName || user.collegeName || "";

  const SidebarInner = (
    <div className="flex h-full flex-col">
      <NavLink
        to={HOME_BY_ROLE[user.role] || "/"}
        end
        onClick={() => setOpen(false)}
        className="group flex items-center gap-2.5 px-5 py-5 focus-ring"
        aria-label="Home — go to dashboard"
      >
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-on-primary shadow-sm transition-transform duration-200 group-hover:scale-105">
          <GraduationCap size={20} />
        </span>
        <div>
          <p className="font-bold leading-tight tracking-tight">CampusOS</p>
          <p className="mono text-[10px] uppercase tracking-[0.18em] text-muted-fg">Home · Dashboard</p>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-ring ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-fg hover:bg-muted hover:text-foreground"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary shadow-[0_0_10px_rgb(var(--primary)/0.7)]" />
                )}
                <l.icon size={18} className={isActive ? "text-primary" : ""} />
                {l.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <NavLink
          to={`/${user.role}/profile`}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-2 py-2 transition-colors ${isActive ? "bg-muted" : "hover:bg-muted"}`
          }
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary/15 text-secondary text-sm font-semibold">
            {user.avatarFileId ? <img src={avatarUrl(user.avatarFileId)} alt="" className="h-full w-full object-cover" /> : initials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-fg">{roleLabel[user.role]}</p>
          </div>
        </NavLink>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-surface lg:block">
        {SidebarInner}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 border-r border-border bg-surface animate-fade-up">
            {SidebarInner}
          </aside>
        </div>
      )}

      <div className="hud-grid flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen((o) => !o)}
              className="rounded-lg p-2 text-muted-fg hover:bg-muted focus-ring lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden sm:block">
              <Badge tone="primary">{roleLabel[user.role]}</Badge>
              {scope && <span className="ml-2 text-sm text-muted-fg">{scope}</span>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell />
            <button
              onClick={toggle}
              className="rounded-lg p-2 text-muted-fg hover:bg-muted focus-ring cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-fg hover:bg-muted hover:text-destructive focus-ring cursor-pointer"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
