import { useState } from "react";
import {
  Briefcase,
  Compass,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Sun,
  X,
} from "lucide-react";
import type { CareerProfile, WorkspaceTab } from "../types/career";

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  profile: CareerProfile;
  onOpenProfileModal: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  roadmapProgressPct: number;
  applicationCount: number;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "roadmap", label: "Career Roadmap", icon: Compass },
  { id: "resume", label: "Resume Studio", icon: FileText },
  { id: "interview", label: "Interview Lab", icon: MessageSquare },
  { id: "applications", label: "Pipeline & Coach", icon: Briefcase },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  profile,
  onOpenProfileModal,
  isDark,
  onToggleTheme,
  mobileOpen,
  onCloseMobile,
  roadmapProgressPct,
  applicationCount,
}: SidebarProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);

  const initials = profile.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleNav = (id: WorkspaceTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 dark:border-slate-800 dark:bg-slate-900 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNav("overview")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-50"
          >
            PathPilot AI
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isActive
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-50"
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === "roadmap" && roadmapProgressPct > 0 && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {roadmapProgressPct}%
                  </span>
                )}
                {item.id === "applications" && applicationCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    {applicationCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4 space-y-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:bg-slate-800/80"
          >
            {!avatarFailed ? (
              <img
                src="/src/assets/images/avatar_career_user_1796313005733.jpg"
                alt={profile.name}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-semibold text-white">
                {initials || "PP"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {profile.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {profile.targetRole}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              {isDark ? (
                <Sun className="h-4 w-4 shrink-0" />
              ) : (
                <Moon className="h-4 w-4 shrink-0" />
              )}
              <span>{isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
