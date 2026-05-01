import {
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  MessageCircleMore,
  Table2,
  X,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Find Leads", to: "/find-leads", icon: MapPinned },
  { label: "Leads", to: "/leads", icon: Table2 },
  { label: "Messages", to: "/messages", icon: MessageCircleMore },
  { label: "Pipeline", to: "/pipeline", icon: KanbanSquare },
];

export default function Sidebar({
  followUpCount,
  isOpen,
  onClose,
  onOpen,
}) {
  const { logout, user } = useAuth();

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-40 rounded-2xl border border-white/10 bg-ink-900/80 p-3 text-slate-50 lg:hidden"
        onClick={onOpen}
        aria-label="Open navigation"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div
        className={`fixed inset-0 z-30 bg-black/50 transition lg:hidden ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-80 flex-col border-r border-white/10 bg-ink-950/95 p-6 backdrop-blur transition-transform lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="font-display text-2xl text-white">DentLeads</p>
            <p className="text-sm text-slate-400">Lahore outreach cockpit</p>
          </div>
          <button
            type="button"
            className="rounded-2xl border border-white/10 p-2 text-slate-200 lg:hidden"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-2">
          {navItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-2xl px-4 py-3 transition ${
                  isActive
                    ? "bg-brand-500 text-white"
                    : "text-slate-200 hover:bg-white/5"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-5 w-5" />
                {label}
              </span>
              {label === "Dashboard" && followUpCount > 0 ? (
                <span className="rounded-full bg-rose-500/25 px-2 py-1 text-xs text-rose-100">
                  {followUpCount}
                </span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-3xl border border-white/10 bg-white/5 p-4">
          <p className="font-medium text-white">{user?.name}</p>
          <p className="mt-1 text-sm text-slate-400">{user?.email}</p>
          <button
            type="button"
            className="button-secondary mt-4 w-full"
            onClick={logout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

