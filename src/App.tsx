/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import { ApplicationsCoachView } from "./components/ApplicationsCoachView";
import { InterviewLabView } from "./components/InterviewLabView";
import { OverviewView } from "./components/OverviewView";
import { ProfileModal } from "./components/ProfileModal";
import { ResumeStudioView } from "./components/ResumeStudioView";
import { RoadmapView } from "./components/RoadmapView";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { DEFAULT_PRESET, type CareerPreset } from "./data/presets";
import {
  analyzeCareerProfile,
  analyzeResumeMatch,
  generateCareerRoadmap,
} from "./services/api";
import type {
  ApplicationEntry,
  ApplicationStage,
  CareerAnalysis,
  CareerProfile,
  CareerRoadmap,
  CoachMessage,
  ResumeAnalysis,
  WorkspaceTab,
} from "./types/career";

const STORAGE_KEY = "pathpilot_workspace_v1";
const THEME_KEY = "pathpilot_theme";

interface PersistedWorkspace {
  profile: CareerProfile;
  analysis: CareerAnalysis | null;
  roadmap: CareerRoadmap | null;
  resumeText: string;
  jobDescription: string;
  resumeAnalysis: ResumeAnalysis | null;
  applications: ApplicationEntry[];
  coachMessages: CoachMessage[];
}

function loadInitialWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedWorkspace;
    }
  } catch {
    // Fallback to default preset if storage is unavailable or corrupted
  }
  return {
    profile: DEFAULT_PRESET.profile,
    analysis: null,
    roadmap: null,
    resumeText: DEFAULT_PRESET.sampleResume,
    jobDescription: DEFAULT_PRESET.sampleJobDescription,
    resumeAnalysis: null,
    applications: DEFAULT_PRESET.sampleApplications,
    coachMessages: [],
  };
}

export default function App() {
  const [workspace, setWorkspace] = useState<PersistedWorkspace>(loadInitialWorkspace);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  // Loading & error states for AI workflows
  const [isAnalyzingCareer, setIsAnalyzingCareer] = useState(false);
  const [careerAnalyzeError, setCareerAnalyzeError] = useState<string | null>(null);

  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage write issues
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota issues
    }
  }, [workspace]);

  const handleRunCareerDiagnostic = async () => {
    setCareerAnalyzeError(null);
    setIsAnalyzingCareer(true);
    try {
      const result = await analyzeCareerProfile(workspace.profile);
      setWorkspace((prev) => ({ ...prev, analysis: result }));
    } catch (err) {
      setCareerAnalyzeError(
        err instanceof Error ? err.message : "Failed to run career diagnostic."
      );
    } finally {
      setIsAnalyzingCareer(false);
    }
  };

  const handleGenerateRoadmap = async (focusArea?: string) => {
    setRoadmapError(null);
    setIsGeneratingRoadmap(true);
    try {
      const result = await generateCareerRoadmap(workspace.profile, focusArea);
      setWorkspace((prev) => ({ ...prev, roadmap: result }));
    } catch (err) {
      setRoadmapError(
        err instanceof Error ? err.message : "Failed to generate career roadmap."
      );
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleToggleMilestone = (phaseId: string, milestoneId: string) => {
    setWorkspace((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          phases: prev.roadmap.phases.map((phase) =>
            phase.id !== phaseId
              ? phase
              : {
                  ...phase,
                  milestones: phase.milestones.map((m) =>
                    m.id !== milestoneId ? m : { ...m, completed: !m.completed }
                  ),
                }
          ),
        },
      };
    });
  };

  const handleAnalyzeResume = async () => {
    setResumeError(null);
    setIsAnalyzingResume(true);
    try {
      const result = await analyzeResumeMatch({
        profile: workspace.profile,
        resumeText: workspace.resumeText,
        jobDescription: workspace.jobDescription,
      });
      setWorkspace((prev) => ({ ...prev, resumeAnalysis: result }));
    } catch (err) {
      setResumeError(
        err instanceof Error ? err.message : "Failed to analyze resume alignment."
      );
    } finally {
      setIsAnalyzingResume(false);
    }
  };

  const handleSaveProfile = (updated: CareerProfile) => {
    setWorkspace((prev) => ({
      ...prev,
      profile: updated,
    }));
  };

  const handleApplyPreset = (preset: CareerPreset) => {
    setWorkspace({
      profile: preset.profile,
      analysis: null,
      roadmap: null,
      resumeText: preset.sampleResume,
      jobDescription: preset.sampleJobDescription,
      resumeAnalysis: null,
      applications: preset.sampleApplications,
      coachMessages: [],
    });
  };

  const handleLoadSampleResumeAndJd = () => {
    setWorkspace((prev) => ({
      ...prev,
      resumeText: DEFAULT_PRESET.sampleResume,
      jobDescription: DEFAULT_PRESET.sampleJobDescription,
    }));
  };

  const handleAddApplication = (
    entry: Omit<ApplicationEntry, "id" | "updatedAt">
  ) => {
    const newItem: ApplicationEntry = {
      ...entry,
      id: `app-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    setWorkspace((prev) => ({
      ...prev,
      applications: [newItem, ...prev.applications],
    }));
  };

  const handleUpdateApplicationStage = (id: string, stage: ApplicationStage) => {
    setWorkspace((prev) => ({
      ...prev,
      applications: prev.applications.map((item) =>
        item.id === id
          ? {
              ...item,
              stage,
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : item
      ),
    }));
  };

  const handleDeleteApplication = (id: string) => {
    setWorkspace((prev) => ({
      ...prev,
      applications: prev.applications.filter((item) => item.id !== id),
    }));
  };

  const totalMilestones =
    workspace.roadmap?.phases.reduce((sum, p) => sum + p.milestones.length, 0) ?? 0;
  const completedMilestones =
    workspace.roadmap?.phases.reduce(
      (sum, p) => sum + p.milestones.filter((m) => m.completed).length,
      0
    ) ?? 0;
  const roadmapProgressPct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        profile={workspace.profile}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        roadmapProgressPct={roadmapProgressPct}
        applicationCount={workspace.applications.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeTab={activeTab}
          profile={workspace.profile}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenProfileModal={() => setProfileModalOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeTab === "overview" && (
            <OverviewView
              profile={workspace.profile}
              analysis={workspace.analysis}
              roadmap={workspace.roadmap}
              applications={workspace.applications}
              isAnalyzing={isAnalyzingCareer}
              analyzeError={careerAnalyzeError}
              onRunAnalysis={handleRunCareerDiagnostic}
              onNavigateTab={setActiveTab}
              onOpenProfileModal={() => setProfileModalOpen(true)}
            />
          )}

          {activeTab === "roadmap" && (
            <RoadmapView
              profile={workspace.profile}
              roadmap={workspace.roadmap}
              isGenerating={isGeneratingRoadmap}
              error={roadmapError}
              onGenerateRoadmap={handleGenerateRoadmap}
              onToggleMilestone={handleToggleMilestone}
            />
          )}

          {activeTab === "resume" && (
            <ResumeStudioView
              profile={workspace.profile}
              resumeText={workspace.resumeText}
              jobDescription={workspace.jobDescription}
              analysis={workspace.resumeAnalysis}
              isAnalyzing={isAnalyzingResume}
              error={resumeError}
              onChangeResume={(text) =>
                setWorkspace((prev) => ({ ...prev, resumeText: text }))
              }
              onChangeJobDescription={(text) =>
                setWorkspace((prev) => ({ ...prev, jobDescription: text }))
              }
              onAnalyzeMatch={handleAnalyzeResume}
              onLoadSampleInputs={handleLoadSampleResumeAndJd}
            />
          )}

          {activeTab === "interview" && (
            <InterviewLabView profile={workspace.profile} />
          )}

          {activeTab === "applications" && (
            <ApplicationsCoachView
              profile={workspace.profile}
              roadmap={workspace.roadmap}
              applications={workspace.applications}
              coachMessages={workspace.coachMessages}
              onAddApplication={handleAddApplication}
              onUpdateStage={handleUpdateApplicationStage}
              onDeleteApplication={handleDeleteApplication}
              onUpdateCoachMessages={(messages) =>
                setWorkspace((prev) => ({ ...prev, coachMessages: messages }))
              }
            />
          )}
        </main>
      </div>

      <ProfileModal
        key={workspace.profile.name + workspace.profile.targetRole}
        isOpen={profileModalOpen}
        profile={workspace.profile}
        onClose={() => setProfileModalOpen(false)}
        onSaveProfile={handleSaveProfile}
        onApplyPreset={handleApplyPreset}
      />
    </div>
  );
}
