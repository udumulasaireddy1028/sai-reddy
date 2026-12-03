import { useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileSearch,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { CareerProfile, ResumeAnalysis } from "../types/career";

interface ResumeStudioViewProps {
  profile: CareerProfile;
  resumeText: string;
  jobDescription: string;
  analysis: ResumeAnalysis | null;
  isAnalyzing: boolean;
  error: string | null;
  onChangeResume: (text: string) => void;
  onChangeJobDescription: (text: string) => void;
  onAnalyzeMatch: () => void;
  onLoadSampleInputs: () => void;
}

export function ResumeStudioView({
  profile,
  resumeText,
  jobDescription,
  analysis,
  isAnalyzing,
  error,
  onChangeResume,
  onChangeJobDescription,
  onAnalyzeMatch,
  onLoadSampleInputs,
}: ResumeStudioViewProps) {
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [appliedIndex, setAppliedIndex] = useState<number | null>(null);

  const handleApplyRewrite = (original: string, improved: string, index: number) => {
    if (resumeText.includes(original)) {
      onChangeResume(resumeText.replace(original, improved));
    } else {
      onChangeResume(`${resumeText.trim()}\n- ${improved}`);
    }
    setAppliedIndex(index);
    setTimeout(() => setAppliedIndex(null), 1800);
  };

  const handleCopyPitch = async () => {
    if (!analysis?.tailoredPitch) return;
    await navigator.clipboard.writeText(analysis.tailoredPitch);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 1800);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([resumeText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${profile.name.toLowerCase().replace(/\s+/g, "-")}-resume.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Studio Toolbar */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
            Resume & Job Description Match Studio
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Compare your resume against any target role to surface ATS gaps and apply concrete bullet upgrades.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onLoadSampleInputs}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Load Sample JD & Resume
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            disabled={!resumeText.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export .md</span>
          </button>

          <button
            type="button"
            onClick={onAnalyzeMatch}
            disabled={isAnalyzing || !resumeText.trim() || !jobDescription.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
          >
            {isAnalyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSearch className="h-3.5 w-3.5" />
            )}
            <span>{isAnalyzing ? "Analyzing Match..." : "Analyze Job Match"}</span>
          </button>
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

      {/* Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Editors */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="resume-editor"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Your Living Resume
              </label>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              id="resume-editor"
              rows={12}
              value={resumeText}
              onChange={(e) => onChangeResume(e.target.value)}
              placeholder="Paste your resume text or bullet points here..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-2 flex items-center justify-between">
              <label
                htmlFor="jd-editor"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Target Job Description
              </label>
              <span className="font-mono text-xs tabular-nums text-slate-400">
                {jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0} words
              </span>
            </div>
            <textarea
              id="jd-editor"
              rows={9}
              value={jobDescription}
              onChange={(e) => onChangeJobDescription(e.target.value)}
              placeholder="Paste the job posting requirements and responsibilities..."
              className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950"
            />
          </div>
        </div>

        {/* Right: AI Analysis Results */}
        <div className="space-y-6 lg:col-span-6">
          {isAnalyzing && !analysis ? (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="h-6 w-40 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-32 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ) : analysis ? (
            <>
              {/* Alignment Summary */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-baseline justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Job Description Alignment
                    </p>
                    <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                      {analysis.matchPercentage}%
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      analysis.matchPercentage >= 75
                        ? "text-emerald-700 dark:text-emerald-400"
                        : analysis.matchPercentage >= 55
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-red-700 dark:text-red-400"
                    }`}
                  >
                    {analysis.matchPercentage >= 75
                      ? "Strong Match"
                      : analysis.matchPercentage >= 55
                      ? "Moderate Match"
                      : "Needs Tailoring"}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {analysis.verdictSummary}
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Matched Keywords ({analysis.matchedKeywords.length})
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {analysis.matchedKeywords.join(" · ") || "None detected"}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      Missing High-Signal Terms ({analysis.missingKeywords.length})
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {analysis.missingKeywords.join(" · ") || "All key terms covered"}
                    </p>
                  </div>
                </div>

                {analysis.atsWarnings.length > 0 && (
                  <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Recruiter & ATS Notes
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                      {analysis.atsWarnings.map((w, idx) => (
                        <li key={idx}>• {w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Bullet Rewrites */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  Targeted Bullet Rewrites
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Click Apply Rewrite to update your living resume draft directly.
                </p>

                <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
                  {analysis.bulletRewrites.map((rw, idx) => (
                    <div key={idx} className="space-y-2.5 py-4 first:pt-0 last:pb-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          Before:{" "}
                        </span>
                        <span className="line-through">{rw.original}</span>
                      </div>

                      <div className="text-xs leading-relaxed text-slate-900 dark:text-slate-100">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          After:{" "}
                        </span>
                        <span>{rw.improved}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {rw.rationale}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            handleApplyRewrite(rw.original, rw.improved, idx)
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                          {appliedIndex === idx ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              <span>Applied</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                              <span>Apply Rewrite</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tailored Cover Pitch */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                    Tailored Intro Pitch
                  </h3>
                  <button
                    type="button"
                    onClick={handleCopyPitch}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {copiedPitch ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedPitch ? "Copied" : "Copy Pitch"}</span>
                  </button>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {analysis.tailoredPitch}
                </p>
              </div>
            </>
          ) : (
            <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
              <FileSearch className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                Paste a job description to run match analysis
              </h3>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                PathPilot AI inspects keyword coverage, flags ATS blind spots, and drafts targeted bullet rewrites you can apply in one click.
              </p>
              <button
                type="button"
                onClick={onAnalyzeMatch}
                disabled={!resumeText.trim() || !jobDescription.trim()}
                className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Analyze Job Match
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
