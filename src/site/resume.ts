/* Resume content for the scrolling portfolio. Mirrors Yashraj_Yadav_Resume.pdf. */

export const role = "FULL-STACK DEVELOPER | AI AUTOMATION";
export const tagline = "N8N · LLM WORKFLOWS · PYTHON · REACT";
export const location = "Delhi NCR, India";

export const summary =
  "Full-Stack Developer and 2026 B.E. IT graduate who builds AI automation and workflow systems. Owned an internal operations dashboard from development to production that synced project, communication and payment tools into one system, and supported marketing operations at a digital marketing agency. Builds AI workflows with n8n, Python and LLMs (Gemini, Claude, ChatGPT), including a serverless document automation pipeline and a local RAG agent. Strong in prompt engineering, APIs and webhooks, and documenting automation logic. Oracle-certified in AI Foundations.";

export interface Cert {
  name: string;
  issuer: string;
  date: string;
  note?: string;
  accent: string;
  icon: string;
}

export const certifications: Cert[] = [
  {
    name: "ORACLE CLOUD INFRASTRUCTURE 2025 CERTIFIED AI FOUNDATIONS ASSOCIATE",
    issuer: "Oracle",
    date: "03/2026",
    note: "Valid to 03/2028",
    accent: "8 85% 60%",
    icon: "⌬",
  },
  {
    name: "GOOGLE CLOUD DIGITAL LEADER TRAINING SPECIALIZATION",
    issuer: "Google Cloud via Coursera",
    date: "05/2026",
    accent: "212 92% 62%",
    icon: "☁",
  },
];

export interface SkillGroup {
  label: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    label: "AI & AUTOMATION",
    items: [
      "n8n",
      "AI Workflows",
      "Workflow Automation",
      "Webhooks",
      "Integrations",
      "Data Sync",
      "Workflow Monitoring & Troubleshooting",
    ],
  },
  {
    label: "AI & LLM",
    items: [
      "Gemini",
      "Claude",
      "ChatGPT",
      "Prompt Engineering",
      "RAG",
      "LLM Data Extraction",
      "OCR (AWS Textract)",
      "Llama",
      "ChromaDB",
      "NLP",
    ],
  },
  { label: "LANGUAGES", items: ["Python", "JavaScript", "TypeScript", "SQL"] },
  {
    label: "FULL STACK",
    items: ["React", "Node.js", "Flask", "Astro", "Tailwind CSS", "Headless WordPress", "MongoDB", "Supabase (PostgreSQL)"],
  },
  {
    label: "CLOUD & TOOLS",
    items: ["AWS (Step Functions, Textract)", "Google Cloud", "Serverless", "Vercel", "Git", "GitHub", "Google Sheets", "Excel"],
  },
];

export interface Role {
  title: string;
  org: string;
  period: string;
  points: string[];
}

export const experience: Role[] = [
  {
    title: "WEB DEVELOPER (FULL STACK)",
    org: "Ethixweb | Remote, Delhi",
    period: "06/2026 - 10/2026",
    points: [
      "Owned the company's internal operations dashboard from development to production: automated employee and client management by syncing project tracking, team channels, payment reporting and employee email into one system through API integrations, replacing manual cross-tool updates.",
      "Supported marketing operations for US home-service clients: Google Ads groundwork, social content delivery and campaign tracking alongside the marketing team.",
      "Delivered 3 production websites for US HVAC, plumbing and contractor businesses, from build through DNS deployment, using React, Astro, TypeScript, Tailwind CSS and headless WordPress on Vercel.",
      "Completed client projects end to end across frontend and backend, shipping 2 full redesign iterations driven by direct client feedback.",
      "Led the migration of the team's GitHub repositories to a new organization account and documented branch and deployment workflows.",
    ],
  },
];

export interface School {
  name: string;
  place: string;
  detail: string;
  period: string;
}

export const education: School[] = [
  {
    name: "CHANDIGARH UNIVERSITY",
    place: "University Institute of Engineering",
    detail: "B.E., Information Technology | CGPA 7.4/10",
    period: "2022 - 2026",
  },
  {
    name: "HAPPY MODEL SCHOOL",
    place: "Varanasi, India",
    detail: "Senior Secondary (12th) | 73%",
    period: "2022",
  },
];

export const achievements = [
  {
    rank: "TEAM LEAD",
    text: "Led a 5-member team through a patent application filing for the Multilingual Sentiment Analysis System.",
  },
  {
    rank: "TECHNICAL MENTOR",
    text: "University Coding Club: ran 8 weekend workshops on Java and SQL for 60+ students; average test scores rose 15%.",
  },
  { rank: "2ND PLACE", text: 'YOC "Just A Minute" Public Speaking Contest (out of 50+ participants)' },
];
