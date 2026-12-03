import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Loader2,
  RefreshCw,
  X,
} from "lucide-react";
import { fetchMilestoneGuide } from "../services/api";
import type {
  CareerProfile,
  CareerRoadmap,
  MilestoneGuide,
  RoadmapMilestone,
} from "../types/career";

interface RoadmapViewProps {
  profile: CareerProfile;
  roadmap: CareerRoadmap | null;
  isGenerating: boolean;
  error: string | null;
  onGenerateRoadmap: (focusArea?: string) => void;
  onToggleMilestone: (phaseId: string, milestoneId: string) => void;
}

export function RoadmapView({
  profile,
  roadmap,
  isGenerating,
  error,
  onGenerateRoadmap,
  onToggleMilestone,
}: RoadmapViewProps) {
  const [focusInput, setFocusInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [activeMilestone, setActiveMilestone] = useState<{
    milestone: RoadmapMilestone;
    phaseTitle: string;
  } | null>(null);
  const [guide, setGuide] = useState<MilestoneGuide | null>(null);
  const [guideLoading, setGuideLoading] = useState(false);
  const [guideError, setGuideError] = useState<string | null>(null);

  const handleOpenGuide = async (
    milestone: RoadmapMilestone,
    phaseTitle: string
  ) => {
    setActiveMilestone({ milestone, phaseTitle });
    setGuide(null);
    setGuideError(null);
    setGuideLoading(true);
    try {
      const result = await fetchMilestoneGuide({
        profile,
        milestoneTitle: milestone.title,
        milestoneDeliverable: milestone.deliverable,
        phaseTitle,
      });
      setGuide(result);
    } catch (err) {
      setGuideError(
        err instanceof Error ? err.message : "Failed to load milestone guide."
      );
    } finally {
      setGuideLoading(false);
    }
  };

  const categories = ["All", "Skill", "Project", "Network", "Prep"];

  const totalMilestones =
    roadmap?.phases.reduce((sum, p) => sum + p.milestones.length, 0) ?? 0;
  const completedMilestones =
    roadmap?.phases.reduce(
      (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
      0
    ) ?? 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Roadmap Generator Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              {roadmap ? roadmap.roadmapTitle : `Execution Roadmap: ${profile.targetRole}`}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Calibrated for {profile.weeklyHours} hrs/week over {profile.targetTimeline}. Click any milestone to mark progress or open an AI study guide.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder="Optional focus (e.g., RAG & evals)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none sm:w-64 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => onGenerateRoadmap(focusInput.trim() || undefined)}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>
                {isGenerating
                  ? "Building Roadmap..."
                  : roadmap
                  ? "Regenerate Roadmap"
                  : "Generate AI Roadmap"}
              </span>
            </button>
          </div>
        </div>

        {roadmap && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-mono tabular-nums">
                {completedMilestones}/{totalMilestones} completed
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {roadmap.totalWeeks} weeks total
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                ·
              </span>
              <span className="font-mono tabular-nums">
                {roadmap.weeklyCommitmentHours} hrs/wk
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
          <p className="text-xs leading-relaxed">{error}</p>
        </div>
      )}

      {isGenerating && !roadmap ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="h-5 w-56 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="mt-4 space-y-3">
                <div className="h-14 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
                <div className="h-14 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              </div>
            </div>
          ))}
        </div>
      ) : roadmap ? (
        <div className="space-y-6">
          {roadmap.phases.map((phase) => {
            const visibleMilestones =
              categoryFilter === "All"
                ? phase.milestones
                : phase.milestones.filter(
                    (m) => m.category.toLowerCase() === categoryFilter.toLowerCase()
                  );
            const phaseDone = phase.milestones.filter((m) => m.completed).length;

            return (
              <section
                key={phase.id}
                className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        Phase 0{phase.phaseNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {phase.durationWeeks} weeks
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {phaseDone}/{phase.milestones.length} done
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
                      {phase.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {phase.objective}
                    </p>
                  </div>
                </div>

                {visibleMilestones.length === 0 ? (
                  <p className="px-6 py-5 text-xs text-slate-500 dark:text-slate-400">
                    No milestones match the "{categoryFilter}" filter in this phase.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {visibleMilestones.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-col justify-between gap-4 px-6 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-start dark:hover:bg-slate-800/30"
                      >
                        <div className="flex items-start gap-3.5">
                          <button
                            type="button"
                            onClick={() => onToggleMilestone(phase.id, m.id)}
                            aria-label={
                              m.completed
                                ? `Mark ${m.title} incomplete`
                                : `Mark ${m.title} complete`
                            }
                            className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            {m.completed ? (
                              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Circle className="h-5 w-5" />
                            )}
                          </button>

                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4
                                className={`text-sm font-semibold ${
                                  m.completed
                                    ? "text-slate-400 line-through dark:text-slate-500"
                                    : "text-slate-900 dark:text-slate-100"
                                }`}
                              >
                                {m.title}
                              </h4>
                              <span
                                aria-hidden="true"
                                className="text-slate-300 dark:text-slate-600"
                              >
                                ·
                              </span>
                              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                {m.category}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-slate-300 dark:text-slate-600"
                              >
                                ·
                              </span>
                              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                                {m.estimatedHours} hrs
                              </span>
                            </div>

                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              <span className="font-medium text-slate-700 dark:text-slate-200">
                                Deliverable:{" "}
                              </span>
                              {m.deliverable}
                            </p>

                            {m.resources.length > 0 && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-medium">Topics: </span>
                                {m.resources.join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenGuide(m, phase.title)}
                          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          <span>Study Guide</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <Compass className="mx-auto h-8 w-8 text-blue-600 dark:text-blue-400" />
          <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            No career roadmap generated yet
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Generate a personalized 3-phase execution plan calibrated to your {profile.weeklyHours} hrs/week schedule and {profile.targetRole} goal.
          </p>
          <button
            type="button"
            onClick={() => onGenerateRoadmap()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <span>Generate AI Roadmap</span>
          </button>
        </div>
      )}

      {/* Study Guide Modal */}
      {activeMilestone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {activeMilestone.phaseTitle}
                </p>
                <h3 className="mt-0.5 font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  {activeMilestone.milestone.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveMilestone(null)}
                aria-label="Close study guide"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              {guideLoading ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Preparing step-by-step execution playbook...
                  </p>
                </div>
              ) : guideError ? (
                <p className="text-xs text-red-600 dark:text-red-400">{guideError}</p>
              ) : guide ? (
                <div className="space-y-5 text-sm">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Why This Matters
                    </h4>
                    <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">
                      {guide.overview}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Execution Steps
                    </h4>
                    <ol className="mt-2 space-y-2">
                      {guide.stepByStepPlan.map((step, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                        >
                          <span className="font-mono font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                            0{i + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Hands-On Exercise
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {guide.practicePrompt}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Completion Checklist
                    </h4>
                    <ul className="mt-2 space-y-1.5">
                      {guide.successCriteria.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
