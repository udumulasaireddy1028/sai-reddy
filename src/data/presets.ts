import type { ApplicationEntry, CareerProfile } from "../types/career";

export interface CareerPreset {
  id: string;
  label: string;
  subtitle: string;
  profile: CareerProfile;
  sampleResume: string;
  sampleJobDescription: string;
  sampleApplications: ApplicationEntry[];
}

export const CAREER_PRESETS: CareerPreset[] = [
  {
    id: "ai-product-engineer",
    label: "Frontend Engineer -> AI Product Engineer",
    subtitle: "4 yrs experience · Transition in 6 months",
    profile: {
      name: "Maya Lin",
      currentRole: "Senior Frontend Engineer",
      yearsExperience: 4,
      targetRole: "Staff AI Product Engineer",
      industry: "Developer Tools & Applied AI",
      skills: [
        "TypeScript",
        "React",
        "Design Systems",
        "Node.js",
        "REST & GraphQL",
        "Streaming UI",
      ],
      targetTimeline: "6 months",
      weeklyHours: 10,
      locationPreference: "Hybrid or Remote (US)",
      goalStatement:
        "Bridge deep frontend architecture expertise with LLM orchestration, evaluation pipelines, and reliable agentic user experiences.",
    },
    sampleResume: `MAYA LIN — Senior Frontend Engineer

SUMMARY
Product-focused software engineer with 4+ years building low-latency web applications, design systems, and real-time collaborative interfaces in React and TypeScript.

EXPERIENCE
Senior Frontend Engineer, LatticeFlow (2023 – Present)
- Led the migration of the core analytics workspace to React 19 and TypeScript, reducing bundle size by 28% and improving P95 interaction latency.
- Built a streaming workflow inspector handling 10k+ live events per minute using WebSockets and virtualized rendering.
- Partnered with product and design to standardize 34 accessible UI primitives used across 4 engineering squads.

Frontend Engineer, Northstar Cloud (2021 – 2023)
- Developed customer onboarding flows and interactive usage dashboards serving 45,000 monthly active users.
- Implemented automated Playwright regression tests that cut production UI defects by 40%.

SKILLS
TypeScript, React, Next.js, Node.js, Tailwind CSS, WebSockets, Playwright, Performance Profiling`,
    sampleJobDescription: `Role: AI Product Engineer (Applied AI Platform)

About the Role
We are seeking an AI Product Engineer to own end-to-end user-facing AI workflows—connecting modern TypeScript/React interfaces with multi-step LLM orchestration, structured outputs, and evaluation harnesses.

Requirements
- 4+ years of full-stack or frontend-heavy TypeScript/React engineering experience.
- Experience designing streaming AI interfaces, tool-calling UX, and human-in-the-loop review flows.
- Familiarity with prompt engineering, structured JSON schemas, retrieval-augmented generation (RAG), and offline/online LLM evaluation metrics.
- Strong product intuition and track record shipping measurable customer impact.
- Bonus: Experience with Python or Node.js backend orchestration, vector search, and latency optimization.`,
    sampleApplications: [
      {
        id: "app-1",
        company: "Linearity Labs",
        roleTitle: "AI Product Engineer",
        stage: "Interviewing",
        compensation: "$195k – $225k",
        location: "San Francisco / Hybrid",
        updatedAt: "2026-11-28",
        notes: "Completed recruiter screen. Preparing system & streaming UX walkthrough.",
      },
      {
        id: "app-2",
        company: "Verge Compute",
        roleTitle: "Senior Full-Stack AI Engineer",
        stage: "Applied",
        compensation: "$185k – $215k",
        location: "Remote",
        updatedAt: "2026-12-01",
        notes: "Submitted tailored resume highlighting real-time streaming inspector.",
      },
      {
        id: "app-3",
        company: "Cairn Systems",
        roleTitle: "Staff Frontend & AI Interfaces",
        stage: "Saved",
        compensation: "$210k – $240k",
        location: "New York / Hybrid",
        updatedAt: "2026-12-02",
        notes: "Reach out to former colleague on the developer experience team for referral.",
      },
    ],
  },
  {
    id: "growth-pm",
    label: "Marketing Analyst -> Growth Product Manager",
    subtitle: "3 yrs experience · Transition in 4 months",
    profile: {
      name: "Jordan Patel",
      currentRole: "Senior Growth Marketing Analyst",
      yearsExperience: 3,
      targetRole: "Growth Product Manager",
      industry: "B2B SaaS",
      skills: [
        "SQL",
        "Amplitude & Mixpanel",
        "A/B Experimentation",
        "Lifecycle Funnels",
        "Customer Discovery",
        "Looker",
      ],
      targetTimeline: "4 months",
      weeklyHours: 8,
      locationPreference: "Remote or NYC",
      goalStatement:
        "Move from analyzing acquisition funnels to owning activation experiments, onboarding flows, and self-serve monetization loops.",
    },
    sampleResume: `JORDAN PATEL — Senior Growth Marketing Analyst

SUMMARY
Analytical growth specialist with 3+ years driving B2B SaaS funnel conversion through experimentation, cohort telemetry, and cross-functional GTM execution.

EXPERIENCE
Senior Growth Marketing Analyst, MetricPulse (2024 – Present)
- Designed and analyzed 24 onboarding and pricing page A/B tests, lifting trial-to-paid conversion by 14% across self-serve accounts.
- Built SQL and Amplitude retention cohorts uncovering a Day-3 activation drop-off, informing a product checklist redesign.

Marketing Analyst, HarborDesk (2022 – 2024)
- Automated weekly executive attribution reporting in Looker, saving 6 hours of manual analyst work per week.

SKILLS
SQL, Amplitude, Mixpanel, Experiment Design, Cohort Analysis, Looker, Figma Basics`,
    sampleJobDescription: `Role: Growth Product Manager (Activation & Monetization)

Responsibilities
- Own the end-to-end self-serve onboarding, activation, and upgrade product surfaces.
- Write crisp PRDs, partner with engineering and design, and run high-velocity A/B experiments.
- Define North Star activation metrics and diagnose friction using product analytics and user interviews.

Qualifications
- 3+ years in product management, growth analytics, or product-led growth roles.
- Deep fluency in SQL, experimentation statistics, and funnel diagnostics.
- Proven examples partnering directly with engineering to ship product changes.`,
    sampleApplications: [
      {
        id: "app-pm-1",
        company: "RelayStack",
        roleTitle: "Growth Product Manager",
        stage: "Applied",
        compensation: "$160k – $185k",
        location: "Remote",
        updatedAt: "2026-11-30",
        notes: "Shared 1-page activation tear-down along with application.",
      },
    ],
  },
  {
    id: "cloud-platform",
    label: "CS Graduate -> Cloud & Platform Engineer",
    subtitle: "1 yr experience · Launch in 3 months",
    profile: {
      name: "Devon Brooks",
      currentRole: "Junior Backend Developer",
      yearsExperience: 1,
      targetRole: "Cloud & Platform Engineer",
      industry: "Cloud Infrastructure",
      skills: [
        "Python",
        "Go Basics",
        "Docker",
        "Linux",
        "PostgreSQL",
        "GitHub Actions",
      ],
      targetTimeline: "3 months",
      weeklyHours: 14,
      locationPreference: "Hybrid (Austin / Seattle)",
      goalStatement:
        "Build production-grade Kubernetes, Terraform, and observability projects to land a core platform infrastructure role.",
    },
    sampleResume: `DEVON BROOKS — Junior Backend Developer

SUMMARY
Computer Science graduate with 1 year of production experience building REST APIs, containerizing services with Docker, and automating CI pipelines.

EXPERIENCE
Junior Backend Developer, ClearLedger (2025 – Present)
- Built Python FastAPI microservices backed by PostgreSQL with automated GitHub Actions test suites.
- Containerized 5 internal services using multi-stage Dockerfiles, cutting image sizes by 52%.

SKILLS
Python, Go, Docker, Linux, PostgreSQL, GitHub Actions, AWS Basics`,
    sampleJobDescription: `Role: Cloud Platform Engineer

What You Will Do
- Provision and maintain multi-environment cloud infrastructure using Terraform and Kubernetes.
- Improve CI/CD reliability, container security, and OpenTelemetry observability across engineering teams.

Requirements
- Solid foundation in Linux, networking, Docker, and at least one language (Go or Python).
- Hands-on experience with Terraform, Kubernetes, and AWS/GCP core primitives.`,
    sampleApplications: [
      {
        id: "app-cp-1",
        company: "StrataGrid",
        roleTitle: "Platform Engineer I",
        stage: "Saved",
        compensation: "$135k – $155k",
        location: "Seattle / Hybrid",
        updatedAt: "2026-12-01",
        notes: "Finish Terraform EKS cluster lab before applying.",
      },
    ],
  },
];

export const DEFAULT_PRESET = CAREER_PRESETS[0];
