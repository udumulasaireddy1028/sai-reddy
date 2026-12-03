import { Menu, SlidersHorizontal } from "lucide-react";
import type { CareerProfile, WorkspaceTab } from "../types/career";

interface TopBarProps {
  activeTab: WorkspaceTab;
  profile: CareerProfile;
  onOpenMobileMenu: () => void;
  onOpenProfileModal: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, string> = {
  overview: "Overview",
  roadmap: "Career Roadmap",
  resume: "Resume Studio",
  interview: "Interview Lab",
  applications: "Pipeline & Coach",
};

export function TopBar({
  activeTab,
  profile,
  onOpenMobileMenu,
  onOpenProfileModal,
}: TopBarProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-medium text-slate-500 sm:inline whitespace-nowrap dark:text-slate-400">
            PathPilot AI
          </span>
          <span className="hidden text-slate-300 sm:inline dark:text-slate-600" aria-hidden="true">
            /
          </span>
          <h1 className="truncate font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {TAB_TITLES[activeTab]}
          </h1>
          <span className="hidden text-slate-300 md:inline dark:text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="hidden truncate text-xs text-slate-500 md:inline dark:text-slate-400">
            {profile.currentRole} to {profile.targetRole}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenProfileModal}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
          <span>Edit Career Profile</span>
        </button>
      </div>
    </header>
  );
}
