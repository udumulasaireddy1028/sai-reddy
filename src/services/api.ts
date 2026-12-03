import type {
  CareerAnalysis,
  CareerProfile,
  CareerRoadmap,
  CoachMessage,
  InterviewEvaluation,
  MilestoneGuide,
  OutreachDraft,
  ResumeAnalysis,
} from "../types/career";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function analyzeCareerProfile(
  profile: CareerProfile
): Promise<CareerAnalysis> {
  const result = await postJson<Omit<CareerAnalysis, "generatedAt">>(
    "/api/career/analyze",
    { profile }
  );
  return {
    ...result,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateCareerRoadmap(
  profile: CareerProfile,
  focusArea?: string
): Promise<CareerRoadmap> {
  const result = await postJson<Omit<CareerRoadmap, "generatedAt">>(
    "/api/career/roadmap",
    { profile, focusArea }
  );
  return {
    ...result,
    generatedAt: new Date().toISOString(),
  };
}

export async function fetchMilestoneGuide(params: {
  profile: CareerProfile;
  milestoneTitle: string;
  milestoneDeliverable: string;
  phaseTitle: string;
}): Promise<MilestoneGuide> {
  return postJson<MilestoneGuide>("/api/career/milestone-guide", params);
}

export async function analyzeResumeMatch(params: {
  profile: CareerProfile;
  resumeText: string;
  jobDescription: string;
}): Promise<ResumeAnalysis> {
  const result = await postJson<Omit<ResumeAnalysis, "analyzedAt">>(
    "/api/career/resume-analyze",
    params
  );
  return {
    ...result,
    analyzedAt: new Date().toISOString(),
  };
}

export interface InterviewApiResponse {
  hasEvaluation: boolean;
  evaluation?: InterviewEvaluation;
  nextQuestion: string;
  questionFocus: string;
}

export async function stepMockInterview(params: {
  profile: CareerProfile;
  interviewType: string;
  difficulty: string;
  targetCompany?: string;
  history: Array<{ role: "interviewer" | "candidate"; content: string }>;
  userAnswer?: string;
}): Promise<InterviewApiResponse> {
  return postJson<InterviewApiResponse>("/api/career/interview", params);
}

export async function generateOutreachDraft(params: {
  profile: CareerProfile;
  company: string;
  roleTitle: string;
  stage: string;
  tone: string;
  notes?: string;
}): Promise<OutreachDraft> {
  return postJson<OutreachDraft>("/api/career/outreach", params);
}

export async function streamCoachResponse(params: {
  profile: CareerProfile;
  roadmapSummary: string;
  applicationsSummary: string;
  messages: Array<Pick<CoachMessage, "role" | "content">>;
  onChunk: (text: string) => void;
}): Promise<void> {
  const res = await fetch("/api/career/coach", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      profile: params.profile,
      roadmapSummary: params.roadmapSummary,
      applicationsSummary: params.applicationsSummary,
      messages: params.messages,
    }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || `Coach request failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("Streaming response unavailable.");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr) continue;
      const event = JSON.parse(jsonStr) as {
        text?: string;
        done?: boolean;
        error?: string;
      };
      if (event.error) {
        throw new Error(event.error);
      }
      if (event.text) {
        params.onChunk(event.text);
      }
    }
  }
}
