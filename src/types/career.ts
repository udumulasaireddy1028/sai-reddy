export type WorkspaceTab =
  | "overview"
  | "roadmap"
  | "resume"
  | "interview"
  | "applications";

export interface CareerProfile {
  name: string;
  currentRole: string;
  yearsExperience: number;
  targetRole: string;
  industry: string;
  skills: string[];
  targetTimeline: string;
  weeklyHours: number;
  locationPreference: string;
  goalStatement: string;
}

export interface SkillDimension {
  dimension: string;
  currentCoverage: number;
  targetLevel: number;
  gapSummary: string;
}

export interface CareerStrength {
  skill: string;
  leverageNote: string;
}

export interface CriticalGap {
  skill: string;
  priority: "High" | "Medium" | string;
  actionHint: string;
  estimatedHours: number;
}

export interface MarketOutlook {
  salaryRange: string;
  demandTrend: string;
  topHiringSignals: string[];
}

export interface CareerAnalysis {
  executiveSummary: string;
  skillDimensions: SkillDimension[];
  strengths: CareerStrength[];
  criticalGaps: CriticalGap[];
  marketOutlook: MarketOutlook;
  nextBestAction: {
    title: string;
    description: string;
    estimatedMinutes: number;
  };
  generatedAt: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  category: string;
  estimatedHours: number;
  deliverable: string;
  resources: string[];
  completed?: boolean;
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  durationWeeks: number;
  objective: string;
  milestones: RoadmapMilestone[];
}

export interface CareerRoadmap {
  roadmapTitle: string;
  totalWeeks: number;
  weeklyCommitmentHours: number;
  phases: RoadmapPhase[];
  generatedAt: string;
}

export interface MilestoneGuide {
  overview: string;
  stepByStepPlan: string[];
  practicePrompt: string;
  successCriteria: string[];
}

export interface BulletRewrite {
  original: string;
  improved: string;
  rationale: string;
}

export interface ResumeAnalysis {
  matchPercentage: number;
  verdictSummary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  atsWarnings: string[];
  bulletRewrites: BulletRewrite[];
  tailoredPitch: string;
  analyzedAt: string;
}

export interface InterviewEvaluation {
  clarityScore: number;
  depthScore: number;
  impactScore: number;
  strengths: string[];
  improvements: string[];
  coachingTip: string;
  modelAnswerOutline: string;
}

export interface InterviewTurn {
  id: string;
  role: "interviewer" | "candidate";
  content: string;
  questionFocus?: string;
  evaluation?: InterviewEvaluation;
}

export type ApplicationStage = "Saved" | "Applied" | "Interviewing" | "Offer";

export interface ApplicationEntry {
  id: string;
  company: string;
  roleTitle: string;
  stage: ApplicationStage;
  compensation: string;
  location: string;
  updatedAt: string;
  notes: string;
}

export interface OutreachDraft {
  subjectLine: string;
  messageBody: string;
  followUpTip: string;
}

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
