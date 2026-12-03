import { useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
} from "lucide-react";
import { stepMockInterview } from "../services/api";
import type { CareerProfile, InterviewTurn } from "../types/career";

interface InterviewLabViewProps {
  profile: CareerProfile;
}

const INTERVIEW_TYPES = [
  "Behavioral",
  "Technical",
  "Product Strategy",
  "Hiring Manager",
] as const;

const DIFFICULTIES = ["Mid-Level", "Senior", "Staff / Lead"] as const;

export function InterviewLabView({ profile }: InterviewLabViewProps) {
  const [interviewType, setInterviewType] = useState<string>("Behavioral");
  const [difficulty, setDifficulty] = useState<string>("Senior");
  const [targetCompany, setTargetCompany] = useState<string>("");
  const [turns, setTurns] = useState<InterviewTurn[]>([]);
  const [answerDraft, setAnswerDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOutlineForId, setShowOutlineForId] = useState<string | null>(null);

  const startSession = async () => {
    setError(null);
    setIsLoading(true);
    setTurns([]);
    setShowOutlineForId(null);
    try {
      const res = await stepMockInterview({
        profile,
        interviewType,
        difficulty,
        targetCompany: targetCompany.trim() || undefined,
        history: [],
      });
      setTurns([
        {
          id: `turn-${Date.now()}`,
          role: "interviewer",
          content: res.nextQuestion,
          questionFocus: res.questionFocus,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to start mock interview."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async () => {
    const trimmed = answerDraft.trim();
    if (!trimmed || isLoading) return;

    setError(null);
    setIsLoading(true);

    const candidateTurn: InterviewTurn = {
      id: `turn-c-${Date.now()}`,
      role: "candidate",
      content: trimmed,
    };

    const historyPayload = turns.map((t) => ({
      role: t.role,
      content: t.content,
    }));

    try {
      const res = await stepMockInterview({
        profile,
        interviewType,
        difficulty,
        targetCompany: targetCompany.trim() || undefined,
        history: historyPayload,
        userAnswer: trimmed,
      });

      const evaluatedCandidateTurn: InterviewTurn = {
        ...candidateTurn,
        evaluation: res.hasEvaluation ? res.evaluation : undefined,
      };

      const nextInterviewerTurn: InterviewTurn = {
        id: `turn-i-${Date.now() + 1}`,
        role: "interviewer",
        content: res.nextQuestion,
        questionFocus: res.questionFocus,
      };

      setTurns((prev) => [...prev, evaluatedCandidateTurn, nextInterviewerTurn]);
      setAnswerDraft("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to evaluate your answer."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const latestInterviewerTurn = [...turns]
    .reverse()
    .find((t) => t.role === "interviewer");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Configurator Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              AI Mock Interview Simulator
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Practice role-calibrated questions for {profile.targetRole} with instant rubric feedback and follow-ups.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Format
              </label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {INTERVIEW_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Calibration
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Company Style (Optional)
              </label>
              <input
                type="text"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                placeholder="e.g., Stripe, Anthropic"
                className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={startSession}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
            >
              {isLoading && turns.length === 0 ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : turns.length > 0 ? (
                <RotateCcw className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              <span>{turns.length > 0 ? "New Session" : "Start Interview"}</span>
            </button>
          </div>
        </div>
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

      {turns.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <MessageSquare className="mx-auto h-8 w-8 text-blue-600 dark:text-blue-400" />
          <h3 className="mt-3 font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            Configure your round and start practicing
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
            Select Behavioral, Technical, Product Strategy, or Hiring Manager format above. PathPilot AI scores your responses on Clarity, Depth, and Impact, then asks realistic follow-ups.
          </p>
          <button
            type="button"
            onClick={startSession}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Start {interviewType} Round</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Active Question + Response Composer */}
          <div className="space-y-5 lg:col-span-7">
            {latestInterviewerTurn && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    Active Question
                  </span>
                  {latestInterviewerTurn.questionFocus && (
                    <span>{latestInterviewerTurn.questionFocus}</span>
                  )}
                </div>

                <p className="mt-3 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-50">
                  {latestInterviewerTurn.content}
                </p>

                <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="interview-answer"
                      className="text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Your Response (STAR or structured technical explanation)
                    </label>
                    <span className="font-mono text-xs tabular-nums text-slate-400">
                      {answerDraft.trim() ? answerDraft.trim().split(/\s+/).length : 0} words
                    </span>
                  </div>

                  <textarea
                    id="interview-answer"
                    rows={7}
                    value={answerDraft}
                    onChange={(e) => setAnswerDraft(e.target.value)}
                    placeholder="Structure your answer: Context/Situation, your specific ownership & technical/strategic tradeoffs, and measurable outcome..."
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />

                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Tip: Quantify impact (latency, revenue, adoption, or team velocity).
                    </p>
                    <button
                      type="button"
                      onClick={submitAnswer}
                      disabled={isLoading || !answerDraft.trim()}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
                    >
                      {isLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      <span>{isLoading ? "Evaluating..." : "Submit Answer"}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Evaluations & Transcript */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Answer Feedback & Rubric
              </h3>

              {turns.filter((t) => t.role === "candidate" && t.evaluation).length ===
              0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Submit your first response on the left to receive structured scoring across Clarity, Depth, and Impact, along with a model answer outline.
                </p>
              ) : (
                <div className="mt-4 space-y-5 divide-y divide-slate-200 dark:divide-slate-800">
                  {[...turns]
                    .reverse()
                    .filter((t) => t.role === "candidate" && t.evaluation)
                    .map((turn) => {
                      const ev = turn.evaluation!;
                      const isExpanded = showOutlineForId === turn.id;

                      return (
                        <div key={turn.id} className="space-y-3 pt-4 first:pt-0">
                          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/60">
                            <div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Clarity
                              </p>
                              <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                                {ev.clarityScore}/10
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Depth
                              </p>
                              <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                                {ev.depthScore}/10
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Impact
                              </p>
                              <p className="font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-50">
                                {ev.impactScore}/10
                              </p>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              What worked
                            </p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                              {ev.strengths.map((s, idx) => (
                                <li key={idx}>• {s}</li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                              Tighten next time
                            </p>
                            <ul className="mt-1 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                              {ev.improvements.map((imp, idx) => (
                                <li key={idx}>• {imp}</li>
                              ))}
                            </ul>
                          </div>

                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            <span className="font-semibold">Coaching tip: </span>
                            {ev.coachingTip}
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              setShowOutlineForId(isExpanded ? null : turn.id)
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                          >
                            <span>
                              {isExpanded
                                ? "Hide Model Answer Outline"
                                : "View Model Answer Outline"}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300">
                              {ev.modelAnswerOutline}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
