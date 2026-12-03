import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { CAREER_PRESETS, type CareerPreset } from "../data/presets";
import type { CareerProfile } from "../types/career";

interface ProfileModalProps {
  isOpen: boolean;
  profile: CareerProfile;
  onClose: () => void;
  onSaveProfile: (updated: CareerProfile) => void;
  onApplyPreset: (preset: CareerPreset) => void;
}

export function ProfileModal({
  isOpen,
  profile,
  onClose,
  onSaveProfile,
  onApplyPreset,
}: ProfileModalProps) {
  const [draft, setDraft] = useState<CareerProfile>(profile);
  const [skillInput, setSkillInput] = useState("");

  if (!isOpen) return null;

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!draft.skills.includes(trimmed)) {
      setDraft({ ...draft, skills: [...draft.skills, trimmed] });
    }
    setSkillInput("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setDraft({
      ...draft,
      skills: draft.skills.filter((s) => s !== skillToRemove),
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="profile-modal-title"
              className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
            >
              Career Profile & Target Direction
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All PathPilot AI diagnostics, roadmaps, and mock interviews calibrate to this profile.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/50">
          <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            Quick-Start Career Tracks
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {CAREER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setDraft(preset.profile);
                  onApplyPreset(preset);
                  onClose();
                }}
                className="rounded-lg border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-blue-500 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-500"
              >
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {preset.label}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {preset.subtitle}
                </p>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Your Name
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={40}
                required
                value={draft.yearsExperience}
                onChange={(e) =>
                  setDraft({ ...draft, yearsExperience: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Current Role
              </label>
              <input
                type="text"
                required
                value={draft.currentRole}
                onChange={(e) => setDraft({ ...draft, currentRole: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Role
              </label>
              <input
                type="text"
                required
                value={draft.targetRole}
                onChange={(e) => setDraft({ ...draft, targetRole: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Industry
              </label>
              <input
                type="text"
                required
                value={draft.industry}
                onChange={(e) => setDraft({ ...draft, industry: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Location / Work Style
              </label>
              <input
                type="text"
                value={draft.locationPreference}
                onChange={(e) => setDraft({ ...draft, locationPreference: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Target Timeline
              </label>
              <select
                value={draft.targetTimeline}
                onChange={(e) => setDraft({ ...draft, targetTimeline: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="3 months">3 months (Intensive)</option>
                <option value="6 months">6 months (Balanced)</option>
                <option value="9 months">9 months (Steady)</option>
                <option value="12 months">12 months (Long-term)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Weekly Prep Hours
              </label>
              <input
                type="number"
                min={2}
                max={45}
                required
                value={draft.weeklyHours}
                onChange={(e) =>
                  setDraft({ ...draft, weeklyHours: Number(e.target.value) || 5 })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Current Skills (click a skill to remove)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill (e.g., Python, RAG, System Design)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {draft.skills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-red-800 dark:hover:bg-red-950/40 dark:hover:text-red-300"
                >
                  <span>{skill}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              Career Objective
            </label>
            <textarea
              rows={2}
              value={draft.goalStatement}
              onChange={(e) => setDraft({ ...draft, goalStatement: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Save Career Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
