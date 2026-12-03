import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Loader2,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import type {
  ApplicationEntry,
  CareerAnalysis,
  CareerProfile,
  CareerRoadmap,
  WorkspaceTab,
} from "../types/career";

interface OverviewViewProps {
  profile: CareerProfile;
  analysis: CareerAnalysis | null;
  roadmap: CareerRoadmap | null;
  applications: ApplicationEntry[];
  isAnalyzing: boolean;
  analyzeError: string | null;
  onRunAnalysis: () => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenProfileModal: () => void;
}

export function OverviewView({
  profile,
  analysis,
  roadmap,
  applications,
  isAnalyzing,
  analyzeError,
  onRunAnalysis,
  onNavigateTab,
  onOpenProfileModal,
}: OverviewViewProps) {
  const [bannerFailed, setBannerFailed] = useState(false);

  const totalMilestones =
    roadmap?.phases.reduce((sum, p) => sum + p.milestones.length, 0) ?? 0;
  const completedMilestones =
    roadmap?.phases.reduce(
      (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
      0
    ) ?? 0;
  const completionPct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const loggedHours =
    roadmap?.phases.reduce(
      (sum, p) =>
        sum +
        p.milestones
          .filter((m) => m.completed)
          .reduce((mSum, m) => mSum + m.estimatedHours, 0),
      0
    ) ?? 0;

  const activeInterviewCount = applications.filter(
    (a) => a.stage === "Interviewing" || a.stage === "Offer"
  ).length;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Editorial Career Direction Hero Split */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>{profile.industry}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{profile.yearsExperience} yrs experience</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{profile.weeklyHours} hrs/week pace</span>
                <span aria-hidden="true">·</span>
                <span>{profile.targetTimeline} horizon</span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance] dark:text-slate-50">
                {profile.currentRole} to {profile.targetRole}
              </h2>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {profile.goalStatement ||
                  "Calibrate your skill gaps, execution milestones, and interview readiness in one structured workspace."}
              </p>

              <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  Core stack:{" "}
                </span>
                <span>{profile.skills.join(" · ") || "No skills listed yet"}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onRunAnalysis}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {isAnalyzing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>
                  {isAnalyzing
                    ? "Running Diagnostic..."
                    : analysis
                    ? "Refresh Career Diagnostic"
                    : "Run Career Diagnostic"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab("roadmap")}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{roadmap ? "View Roadmap" : "Build AI Roadmap"}</span>
              </button>

              <button
                type="button"
                onClick={onOpenProfileModal}
                className="px-2 py-2 text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline whitespace-nowrap shrink-0 dark:text-slate-400 dark:hover:text-slate-100"
              >
                Adjust profile
              </button>
            </div>
          </div>

          <div className="relative min-h-52 border-t border-slate-200 lg:col-span-5 lg:border-t-0 lg:border-l dark:border-slate-800">
            {!bannerFailed ? (
              <img
                src="/src/assets/images/career_blueprint_banner_1796313006233.jpg"
                alt="Architectural career blueprint and drafting compass"
                referrerPolicy="no-referrer"
                onError={() => setBannerFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-52 flex-col items-center justify-center bg-slate-100 p-6 text-center dark:bg-slate-800/50">
                <Compass className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {profile.targetRole} Trajectory
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column Tabular KPI Strip */}
      <section
        aria-label="Workspace summary metrics"
        className="grid grid-cols-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Roadmap Completion
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {completionPct}%
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {completedMilestones} of {totalMilestones} milestones
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completed Prep Hours
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {loggedHours} hrs
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {profile.weeklyHours} hrs/wk target
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Pipeline
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {applications.length}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {activeInterviewCount} interviewing / offer
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Market Band Estimate
          </p>
          <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {analysis?.marketOutlook.salaryRange || "Pending"}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {analysis ? analysis.marketOutlook.demandTrend : "Run diagnostic to calibrate"}
          </p>
        </div>
      </section>

      {analyzeError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <p className="font-semibold">Diagnostic could not complete</p>
            <p className="text-xs leading-relaxed">{analyzeError}</p>
          </div>
        </div>
      )}

      {/* Diagnostic Content / Loading / Empty State */}
      {isAnalyzing && !analysis ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-16 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
            <div className="space-y-3 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              ))}
            </div>
          </div>
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-5 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-32 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
          </div>
        </div>
      ) : analysis ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Executive Assessment & Skill Coverage Matrix */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Executive Readiness Diagnostic
                </h3>
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  Updated {new Date(analysis.generatedAt).toLocaleDateString()}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {analysis.executiveSummary}
              </p>

              <div className="mt-6 space-y-4">
                <h4 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  Capability Coverage vs. Target Role Bar
                </h4>
                <div className="space-y-4">
                  {analysis.skillDimensions.map((dim) => {
                    const coverage = Math.min(100, Math.max(0, dim.currentCoverage));
                    const target = Math.min(100, Math.max(0, dim.targetLevel));
                    return (
                      <div key={dim.dimension} className="space-y-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {dim.dimension}
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                            {coverage}% / {target}% target
                          </span>
                        </div>
                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full bg-slate-300 dark:bg-slate-700"
                            style={{ width: `${target}%` }}
                          />
                          <div
                            className="relative h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                            style={{ width: `${coverage}%` }}
                          />
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {dim.gapSummary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Prioritized Skill Gaps Table */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Priority Skill Gaps to Close
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab("roadmap")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <span>Build Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {analysis.criticalGaps.map((gap) => (
                  <div
                    key={gap.skill}
                    className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-start"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {gap.skill}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            gap.priority.toLowerCase() === "high"
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          {gap.priority} Priority
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {gap.actionHint}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      ~{gap.estimatedHours} hrs
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Next Best Action, Strengths, Hiring Signals */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  Recommended Next Action
                </span>
                <span className="font-mono tabular-nums">
                  {analysis.nextBestAction.estimatedMinutes} min session
                </span>
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                {analysis.nextBestAction.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {analysis.nextBestAction.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onNavigateTab("roadmap")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
                >
                  <span>Open Execution Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("interview")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span>Practice Interview</span>
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Transferable Strengths
              </h3>
              <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                {analysis.strengths.map((item) => (
                  <div key={item.skill} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.skill}
                      </span>
                    </div>
                    <p className="mt-1 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.leverageNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Market Signals
                </h3>
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                What hiring teams evaluate most heavily for {profile.targetRole}:
              </p>
              <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {analysis.marketOutlook.topHiringSignals.map((signal, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-slate-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="leading-relaxed">{signal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Ready to diagnose your transition to {profile.targetRole}
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-400">
            Run an AI career diagnostic to benchmark your current stack against target hiring bars, uncover high-leverage gaps, and surface realistic market benchmarks.
          </p>
          <button
            type="button"
            onClick={onRunAnalysis}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Run Career Diagnostic</span>
          </button>
        </div>
      )}
    </div>
  );
}
