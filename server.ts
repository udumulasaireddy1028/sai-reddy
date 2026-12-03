import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_TEXT = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function handleApiError(res: express.Response, error: unknown, context: string) {
  console.error(`[PathPilot API Error - ${context}]:`, error);
  const errObj = error as { status?: number; message?: string };
  const status =
    typeof errObj?.status === "number" && errObj.status >= 400 && errObj.status < 600
      ? errObj.status
      : 500;
  const rawMessage = errObj?.message || "An unexpected AI service error occurred.";

  let userMessage = rawMessage;
  if (rawMessage.includes("GEMINI_API_KEY")) {
    userMessage = rawMessage;
  } else if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID")) {
    userMessage =
      "Unable to authenticate with Gemini API. Please verify your API key in the Settings > Secrets panel.";
  } else if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    userMessage =
      "Rate limit reached on the AI service. Please wait a moment and try again, or check your quota in Settings > Secrets.";
  }

  res.status(status).json({
    error: userMessage,
    context,
  });
}

interface CareerProfileInput {
  name?: string;
  currentRole: string;
  yearsExperience: number;
  targetRole: string;
  industry: string;
  skills: string[];
  targetTimeline: string;
  weeklyHours: number;
  locationPreference?: string;
  goalStatement?: string;
}

function formatProfileContext(profile: CareerProfileInput): string {
  return [
    `Candidate Name: ${profile.name || "Candidate"}`,
    `Current Role: ${profile.currentRole} (${profile.yearsExperience} years experience)`,
    `Target Role: ${profile.targetRole} in ${profile.industry}`,
    `Current Skills: ${(profile.skills || []).join(", ") || "Not specified"}`,
    `Target Timeline: ${profile.targetTimeline}`,
    `Available Weekly Study Time: ${profile.weeklyHours} hours/week`,
    `Work Preference: ${profile.locationPreference || "Flexible"}`,
    profile.goalStatement ? `Career Objective: ${profile.goalStatement}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "pathpilot-ai" });
  });

  // 1. Career Gap & Market Readiness Analysis
  app.post("/api/career/analyze", async (req, res) => {
    try {
      const { profile } = req.body as { profile?: CareerProfileInput };
      if (!profile || !profile.currentRole || !profile.targetRole) {
        res.status(400).json({ error: "Current role and target role are required." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `Analyze this career transition / growth profile and produce a grounded, practical readiness and skill-gap assessment:\n\n${formatProfileContext(profile)}`,
        config: {
          systemInstruction:
            "You are PathPilot AI, an executive career architect and technical hiring strategist. Provide specific, realistic, non-generic career diagnostics grounded in real industry hiring bars. Avoid fluff and buzzwords.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: {
                type: Type.STRING,
                description: "2-3 sentence candid assessment of fit, leverage, and primary transition hurdle.",
              },
              skillDimensions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dimension: { type: Type.STRING },
                    currentCoverage: { type: Type.INTEGER },
                    targetLevel: { type: Type.INTEGER },
                    gapSummary: { type: Type.STRING },
                  },
                  required: ["dimension", "currentCoverage", "targetLevel", "gapSummary"],
                },
              },
              strengths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    leverageNote: { type: Type.STRING },
                  },
                  required: ["skill", "leverageNote"],
                },
              },
              criticalGaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    actionHint: { type: Type.STRING },
                    estimatedHours: { type: Type.INTEGER },
                  },
                  required: ["skill", "priority", "actionHint", "estimatedHours"],
                },
              },
              marketOutlook: {
                type: Type.OBJECT,
                properties: {
                  salaryRange: { type: Type.STRING },
                  demandTrend: { type: Type.STRING },
                  topHiringSignals: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ["salaryRange", "demandTrend", "topHiringSignals"],
              },
              nextBestAction: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  estimatedMinutes: { type: Type.INTEGER },
                },
                required: ["title", "description", "estimatedMinutes"],
              },
            },
            required: [
              "executiveSummary",
              "skillDimensions",
              "strengths",
              "criticalGaps",
              "marketOutlook",
              "nextBestAction",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "analyze");
    }
  });

  // 2. Dynamic Career Roadmap Generator
  app.post("/api/career/roadmap", async (req, res) => {
    try {
      const { profile, focusArea } = req.body as {
        profile?: CareerProfileInput;
        focusArea?: string;
      };
      if (!profile || !profile.currentRole || !profile.targetRole) {
        res.status(400).json({ error: "Career profile is required to build a roadmap." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `Design a 3-phase execution roadmap tailored to this candidate:\n\n${formatProfileContext(profile)}\n${focusArea ? `\nAdditional Focus Preference: ${focusArea}` : ""}`,
        config: {
          systemInstruction:
            "You are PathPilot AI, an expert career strategist. Create 3 sequential, realistic phases calibrated to the user's weekly study hours and target timeline. Each phase must have 3-4 concrete, verifiable milestones with tangible deliverables (projects, artifacts, or practice blocks).",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roadmapTitle: { type: Type.STRING },
              totalWeeks: { type: Type.INTEGER },
              weeklyCommitmentHours: { type: Type.INTEGER },
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phaseNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    durationWeeks: { type: Type.INTEGER },
                    objective: { type: Type.STRING },
                    milestones: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          title: { type: Type.STRING },
                          category: { type: Type.STRING },
                          estimatedHours: { type: Type.INTEGER },
                          deliverable: { type: Type.STRING },
                          resources: {
                            type: Type.ARRAY,
                            items: { type: Type.STRING },
                          },
                        },
                        required: [
                          "id",
                          "title",
                          "category",
                          "estimatedHours",
                          "deliverable",
                          "resources",
                        ],
                      },
                    },
                  },
                  required: ["id", "phaseNumber", "title", "durationWeeks", "objective", "milestones"],
                },
              },
            },
            required: ["roadmapTitle", "totalWeeks", "weeklyCommitmentHours", "phases"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "roadmap");
    }
  });

  // 3. Milestone Deep-Dive Study Guide
  app.post("/api/career/milestone-guide", async (req, res) => {
    try {
      const { profile, milestoneTitle, milestoneDeliverable, phaseTitle } = req.body as {
        profile?: CareerProfileInput;
        milestoneTitle?: string;
        milestoneDeliverable?: string;
        phaseTitle?: string;
      };
      if (!profile || !milestoneTitle) {
        res.status(400).json({ error: "Profile and milestone details are required." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `Create a focused study & execution guide for this career milestone.\n\nCandidate:\n${formatProfileContext(profile)}\n\nPhase: ${phaseTitle || "Roadmap"}\nMilestone: ${milestoneTitle}\nExpected Deliverable: ${milestoneDeliverable || "Tangible portfolio artifact"}`,
        config: {
          systemInstruction:
            "You are PathPilot AI. Provide a pragmatic, structured execution playbook so the user can complete this milestone efficiently without tutorial hell.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overview: { type: Type.STRING },
              stepByStepPlan: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              practicePrompt: { type: Type.STRING },
              successCriteria: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["overview", "stepByStepPlan", "practicePrompt", "successCriteria"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "milestone-guide");
    }
  });

  // 4. Resume & Job Description Match Analyzer
  app.post("/api/career/resume-analyze", async (req, res) => {
    try {
      const { profile, resumeText, jobDescription } = req.body as {
        profile?: CareerProfileInput;
        resumeText?: string;
        jobDescription?: string;
      };
      if (!resumeText?.trim() || !jobDescription?.trim()) {
        res.status(400).json({ error: "Both resume content and a target job description are required." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `Evaluate this resume against the target job description.\n\n${profile ? `Candidate Context:\n${formatProfileContext(profile)}\n\n` : ""}RESUME:\n${resumeText}\n\nTARGET JOB DESCRIPTION:\n${jobDescription}`,
        config: {
          systemInstruction:
            "You are a senior hiring manager and ATS optimization specialist. Compare the resume strictly against the provided job description. Provide honest match alignment, missing high-signal keywords, and strong, metric-driven bullet rewrites that never fabricate impossible claims (use realistic placeholder brackets like [X%] only when metrics are absent).",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchPercentage: { type: Type.INTEGER },
              verdictSummary: { type: Type.STRING },
              matchedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              atsWarnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              bulletRewrites: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    improved: { type: Type.STRING },
                    rationale: { type: Type.STRING },
                  },
                  required: ["original", "improved", "rationale"],
                },
              },
              tailoredPitch: { type: Type.STRING },
            },
            required: [
              "matchPercentage",
              "verdictSummary",
              "matchedKeywords",
              "missingKeywords",
              "atsWarnings",
              "bulletRewrites",
              "tailoredPitch",
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "resume-analyze");
    }
  });

  // 5. Interactive Mock Interview Simulator
  app.post("/api/career/interview", async (req, res) => {
    try {
      const { profile, interviewType, difficulty, targetCompany, history, userAnswer } = req.body as {
        profile?: CareerProfileInput;
        interviewType?: string;
        difficulty?: string;
        targetCompany?: string;
        history?: Array<{ role: "interviewer" | "candidate"; content: string }>;
        userAnswer?: string;
      };

      if (!profile || !interviewType) {
        res.status(400).json({ error: "Profile and interview type are required." });
        return;
      }

      const ai = getGeminiClient();
      const transcript = (history || [])
        .map((m) => `${m.role === "interviewer" ? "Interviewer" : "Candidate"}: ${m.content}`)
        .join("\n\n");

      const prompt = userAnswer
        ? `Candidate Context:\n${formatProfileContext(profile)}\nInterview Type: ${interviewType} | Level: ${difficulty || "Senior"}${targetCompany ? ` | Company Style: ${targetCompany}` : ""}\n\nConversation So Far:\n${transcript}\n\nLatest Candidate Answer:\n${userAnswer}\n\nEvaluate the latest answer constructively and ask the next realistic follow-up or new question.`
        : `Candidate Context:\n${formatProfileContext(profile)}\nInterview Type: ${interviewType} | Level: ${difficulty || "Senior"}${targetCompany ? ` | Company Style: ${targetCompany}` : ""}\n\nStart the interview by asking a sharp, realistic opening question tailored to the target role. Set hasEvaluation to false.`;

      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: prompt,
        config: {
          systemInstruction:
            "You are an experienced interviewer calibrating candidates for top-tier roles. Be encouraging yet rigorous. When evaluating an answer, score Clarity, Technical/Strategic Depth, and Measurable Impact from 1 to 10, highlight what worked, identify concrete gaps, and give a concise Model Answer Outline before posing the next question.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              hasEvaluation: { type: Type.BOOLEAN },
              evaluation: {
                type: Type.OBJECT,
                properties: {
                  clarityScore: { type: Type.INTEGER },
                  depthScore: { type: Type.INTEGER },
                  impactScore: { type: Type.INTEGER },
                  strengths: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  improvements: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  coachingTip: { type: Type.STRING },
                  modelAnswerOutline: { type: Type.STRING },
                },
                required: [
                  "clarityScore",
                  "depthScore",
                  "impactScore",
                  "strengths",
                  "improvements",
                  "coachingTip",
                  "modelAnswerOutline",
                ],
              },
              nextQuestion: { type: Type.STRING },
              questionFocus: { type: Type.STRING },
            },
            required: ["hasEvaluation", "nextQuestion", "questionFocus"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "interview");
    }
  });

  // 6. Outreach / Follow-up Message Generator
  app.post("/api/career/outreach", async (req, res) => {
    try {
      const { profile, company, roleTitle, stage, tone, notes } = req.body as {
        profile?: CareerProfileInput;
        company?: string;
        roleTitle?: string;
        stage?: string;
        tone?: string;
        notes?: string;
      };
      if (!profile || !company || !roleTitle) {
        res.status(400).json({ error: "Profile, company, and role title are required." });
        return;
      }

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL_TEXT,
        contents: `Draft a crisp, high-response networking or application follow-up message.\n\nCandidate:\n${formatProfileContext(profile)}\n\nTarget Company: ${company}\nRole: ${roleTitle}\nApplication Stage: ${stage || "Saved"}\nOutreach Purpose: ${tone || "Warm Referral"}\nExtra Notes: ${notes || "None"}`,
        config: {
          systemInstruction:
            "You are an executive career coach. Write concise, human, non-sycophantic outreach messages under 150 words that lead with specific value and end with a low-friction call to action.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subjectLine: { type: Type.STRING },
              messageBody: { type: Type.STRING },
              followUpTip: { type: Type.STRING },
            },
            required: ["subjectLine", "messageBody", "followUpTip"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "outreach");
    }
  });

  // 7. Streaming AI Career Coach (SSE)
  app.post("/api/career/coach", async (req, res) => {
    try {
      const { profile, roadmapSummary, applicationsSummary, messages } = req.body as {
        profile?: CareerProfileInput;
        roadmapSummary?: string;
        applicationsSummary?: string;
        messages?: Array<{ role: "user" | "assistant"; content: string }>;
      };

      if (!profile || !messages || messages.length === 0) {
        res.status(400).json({ error: "Profile and at least one message are required." });
        return;
      }

      const ai = getGeminiClient();

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const systemInstruction = [
        "You are PathPilot AI Coach, a pragmatic, senior personal career strategist.",
        "Always ground your guidance in the user's actual profile, roadmap progress, and active job pipeline below.",
        "Be concise, structured (use short numbered steps or clear bullet points), and actionable. Avoid generic motivational filler.",
        "",
        "USER CAREER PROFILE:",
        formatProfileContext(profile),
        roadmapSummary ? `\nROADMAP PROGRESS:\n${roadmapSummary}` : "",
        applicationsSummary ? `\nACTIVE PIPELINE:\n${applicationsSummary}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const formattedContents = messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      const stream = await ai.models.generateContentStream({
        model: MODEL_TEXT,
        contents: formattedContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("[PathPilot Coach Stream Error]:", error);
      const errMsg =
        error instanceof Error ? error.message : "Failed to stream career coach response.";
      if (!res.headersSent) {
        handleApiError(res, error, "coach");
      } else {
        res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
        res.end();
      }
    }
  });

  // Vite middleware in development, static assets in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`PathPilot AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start PathPilot AI server:", err);
  process.exit(1);
});
