import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Mail,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { generateOutreachDraft, streamCoachResponse } from "../services/api";
import type {
  ApplicationEntry,
  ApplicationStage,
  CareerProfile,
  CareerRoadmap,
  CoachMessage,
  OutreachDraft,
} from "../types/career";

interface ApplicationsCoachViewProps {
  profile: CareerProfile;
  roadmap: CareerRoadmap | null;
  applications: ApplicationEntry[];
  coachMessages: CoachMessage[];
  onAddApplication: (entry: Omit<ApplicationEntry, "id" | "updatedAt">) => void;
  onUpdateStage: (id: string, stage: ApplicationStage) => void;
  onDeleteApplication: (id: string) => void;
  onUpdateCoachMessages: (messages: CoachMessage[]) => void;
}

const STAGES: ApplicationStage[] = ["Saved", "Applied", "Interviewing", "Offer"];

const STAGE_TEXT_COLORS: Record<ApplicationStage, string> = {
  Saved: "text-slate-600 dark:text-slate-300",
  Applied: "text-blue-700 dark:text-blue-400",
  Interviewing: "text-amber-700 dark:text-amber-400",
  Offer: "text-emerald-700 dark:text-emerald-400",
};

const QUICK_PROMPTS = [
  "What portfolio project best proves readiness for my target role?",
  "How should I position my transition story in a 60-second intro?",
  "Draft a compensation negotiation checklist for an upcoming offer.",
];

export function ApplicationsCoachView({
  profile,
  roadmap,
  applications,
  coachMessages,
  onAddApplication,
  onUpdateStage,
  onDeleteApplication,
  onUpdateCoachMessages,
}: ApplicationsCoachViewProps) {
  const [stageFilter, setStageFilter] = useState<"All" | ApplicationStage>("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [company, setCompany] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [stage, setStage] = useState<ApplicationStage>("Saved");
  const [compensation, setCompensation] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  // Outreach modal state
  const [outreachTarget, setOutreachTarget] = useState<ApplicationEntry | null>(null);
  const [outreachTone, setOutreachTone] = useState("Warm Referral");
  const [outreachDraft, setOutreachDraft] = useState<OutreachDraft | null>(null);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachError, setOutreachError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Coach chat state
  const [coachInput, setCoachInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !roleTitle.trim()) return;
    onAddApplication({
      company: company.trim(),
      roleTitle: roleTitle.trim(),
      stage,
      compensation: compensation.trim() || "TBD",
      location: location.trim() || profile.locationPreference || "Flexible",
      notes: notes.trim(),
    });
    setCompany("");
    setRoleTitle("");
    setCompensation("");
    setLocation("");
    setNotes("");
    setShowAddForm(false);
  };

  const handleOpenOutreach = async (
    entry: ApplicationEntry,
    tone = "Warm Referral"
  ) => {
    setOutreachTarget(entry);
    setOutreachTone(tone);
    setOutreachDraft(null);
    setOutreachError(null);
    setOutreachLoading(true);
    try {
      const draft = await generateOutreachDraft({
        profile,
        company: entry.company,
        roleTitle: entry.roleTitle,
        stage: entry.stage,
        tone,
        notes: entry.notes,
      });
      setOutreachDraft(draft);
    } catch (err) {
      setOutreachError(
        err instanceof Error ? err.message : "Failed to draft outreach message."
      );
    } finally {
      setOutreachLoading(false);
    }
  };

  const handleCopyOutreach = async () => {
    if (!outreachDraft) return;
    const fullText = `Subject: ${outreachDraft.subjectLine}\n\n${outreachDraft.messageBody}`;
    await navigator.clipboard.writeText(fullText);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const buildContextSummaries = () => {
    const total =
      roadmap?.phases.reduce((sum, p) => sum + p.milestones.length, 0) ?? 0;
    const done =
      roadmap?.phases.reduce(
        (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
        0
      ) ?? 0;
    const roadmapSummary = roadmap
      ? `${roadmap.roadmapTitle} (${done}/${total} milestones completed)`
      : "No roadmap generated yet.";

    const applicationsSummary =
      applications.length > 0
        ? applications
            .map((a) => `${a.company} — ${a.roleTitle} (${a.stage}, ${a.compensation})`)
            .join("; ")
        : "No active applications logged yet.";

    return { roadmapSummary, applicationsSummary };
  };

  const sendCoachMessage = async (textOverride?: string) => {
    const content = (textOverride ?? coachInput).trim();
    if (!content || isStreaming) return;

    setCoachError(null);
    const userMsg: CoachMessage = {
      id: `msg-u-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    const assistantMsgId = `msg-a-${Date.now() + 1}`;
    const placeholderAssistant: CoachMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...coachMessages, userMsg];
    onUpdateCoachMessages([...nextMessages, placeholderAssistant]);
    if (!textOverride) setCoachInput("");
    setIsStreaming(true);

    const { roadmapSummary, applicationsSummary } = buildContextSummaries();
    let accumulated = "";

    try {
      await streamCoachResponse({
        profile,
        roadmapSummary,
        applicationsSummary,
        messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        onChunk: (chunk) => {
          accumulated += chunk;
          onUpdateCoachMessages([
            ...nextMessages,
            { ...placeholderAssistant, content: accumulated },
          ]);
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        },
      });
    } catch (err) {
      setCoachError(
        err instanceof Error ? err.message : "Failed to reach Career Coach."
      );
      onUpdateCoachMessages(nextMessages);
    } finally {
      setIsStreaming(false);
    }
  };

  const filteredApps =
    stageFilter === "All"
      ? applications
      : applications.filter((a) => a.stage === stageFilter);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Application Pipeline Tracker */}
        <section className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center dark:border-slate-800">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Opportunity Pipeline
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Track target companies and generate personalized referral or follow-up emails.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showAddForm ? "Cancel" : "Add Opportunity"}</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddSubmit}
                className="space-y-3 border-b border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Role title"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as ApplicationStage)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Compensation range (e.g., $180k - $210k)"
                    value={compensation}
                    onChange={(e) => setCompensation(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Location & next action notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                  >
                    Save Opportunity
                  </button>
                </div>
              </form>
            )}

            {/* Stage Filter Tabs */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-6 py-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                {(["All", ...STAGES] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStageFilter(tab)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stageFilter === tab
                        ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-50"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                {filteredApps.length} roles
              </span>
            </div>

            {filteredApps.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No opportunities in this stage
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Add a target company to track interviews and generate outreach messages.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredApps.map((app) => (
                  <div key={app.id} className="space-y-2.5 px-6 py-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {app.company}
                          </h3>
                          <span
                            aria-hidden="true"
                            className="text-slate-300 dark:text-slate-600"
                          >
                            ·
                          </span>
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            {app.roleTitle}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums">{app.compensation}</span>
                          <span aria-hidden="true">·</span>
                          <span>{app.location}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{app.updatedAt}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Stage for ${app.company}`}
                          value={app.stage}
                          onChange={(e) =>
                            onUpdateStage(app.id, e.target.value as ApplicationStage)
                          }
                          className={`rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 ${STAGE_TEXT_COLORS[app.stage]}`}
                        >
                          {STAGES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleOpenOutreach(app)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          <span>Draft Email</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteApplication(app.id)}
                          aria-label={`Remove ${app.company}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {app.notes && (
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {app.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right: Context-Aware Streaming AI Career Coach */}
        <section className="flex h-[620px] flex-col rounded-xl border border-slate-200 bg-white lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
              PathPilot AI Career Coach
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Grounded in your {profile.targetRole} target, roadmap progress, and pipeline.
            </p>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {coachMessages.length === 0 ? (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Ask for tailored portfolio project ideas, salary negotiation scripts, networking tactics, or a weekly execution plan.
                </p>
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Suggested Prompts
                  </p>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendCoachMessage(q)}
                      className="block w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-xs font-medium text-slate-700 transition-colors hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-200 dark:hover:border-blue-500"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              coachMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200"
                    }`}
                  >
                    {msg.content || (
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Thinking...</span>
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {coachError && (
            <div className="mx-5 mb-2 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{coachError}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCoachMessage();
            }}
            className="flex items-center gap-2 border-t border-slate-200 p-4 dark:border-slate-800"
          >
            <input
              type="text"
              value={coachInput}
              onChange={(e) => setCoachInput(e.target.value)}
              placeholder="Ask your career coach..."
              disabled={isStreaming}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={isStreaming || !coachInput.trim()}
              aria-label="Send message to AI Coach"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isStreaming ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Outreach Email Draft Modal */}
      {outreachTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Outreach Draft · {outreachTarget.company}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {outreachTarget.roleTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOutreachTarget(null)}
                aria-label="Close outreach modal"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Approach:
                </label>
                <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                  {[
                    "Warm Referral",
                    "Cold Hiring Manager",
                    "Post-Interview Follow-Up",
                  ].map((toneOption) => (
                    <button
                      key={toneOption}
                      type="button"
                      onClick={() => handleOpenOutreach(outreachTarget, toneOption)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                        outreachTone === toneOption
                          ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-50"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {toneOption}
                    </button>
                  ))}
                </div>
              </div>

              {outreachLoading ? (
                <div className="flex flex-col items-center py-8 text-center">
                  <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Drafting tailored message...
                  </p>
                </div>
              ) : outreachError ? (
                <p className="text-xs text-red-600 dark:text-red-400">{outreachError}</p>
              ) : outreachDraft ? (
                <div className="space-y-3">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Subject Line
                    </p>
                    <p className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100">
                      {outreachDraft.subjectLine}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Message Body
                    </p>
                    <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
                      {outreachDraft.messageBody}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold">Tip: </span>
                    {outreachDraft.followUpTip}
                  </p>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={handleCopyOutreach}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      {copiedEmail ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedEmail ? "Copied to Clipboard" : "Copy Message"}</span>
                    </button>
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
