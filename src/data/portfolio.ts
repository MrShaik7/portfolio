// ─────────────────────────────────────────────────────────────
//  All portfolio content lives here. Edit freely — the 3D world,
//  the panels, the minimap and the 2D fallback all read from this.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Shaik Sameer Ahamad',
  headline: 'Software Developer · AI + Full-Stack',
  location: 'Hyderabad, India',
  summary:
    'Software Developer with 3+ years of experience building production-grade applications across AI integration, modern web frameworks and scalable system design. Currently at Sanofi building lab-informatics integrations and AI-driven automation; previously at TCS delivering Gen-AI and full-stack e-commerce solutions.',
  email: 'ahamadsameershaik@gmail.com',
  linkedin: 'https://linkedin.com/in/shaiksameerahamad',
  leetcode: 'https://leetcode.com/u/mr_shaik___',
  resume: 'resume.pdf',
}

export type SectionId =
  | 'hero'
  | 'sanofi'
  | 'observatory'
  | 'webstore'
  | 'skills'
  | 'trophies'
  | 'campus'
  | 'contact'

/** Which primitive model to draw for the landmark. */
export type LandmarkKind =
  | 'garage'
  | 'labTower'
  | 'observatory'
  | 'market'
  | 'workshop'
  | 'trophyPark'
  | 'campus'
  | 'postOffice'

export interface SkillGroup {
  label: string
  items: string[]
}

export interface LinkItem {
  label: string
  href: string
  download?: boolean
}

export interface Section {
  id: SectionId
  /** Name of the landmark in the world (shown on signs and the minimap). */
  landmark: string
  /** Panel heading. */
  title: string
  subtitle?: string
  period?: string
  kind: LandmarkKind
  /** Accent colour for the zone ring, sign and panel. */
  color: string
  bullets?: string[]
  skills?: SkillGroup[]
  links?: LinkItem[]
}

export const skillGroups: SkillGroup[] = [
  { label: 'Languages', items: ['Python', 'JavaScript', 'TypeScript', 'SQL'] },
  {
    label: 'AI',
    items: ['LLMs', 'RAG', 'Embeddings', 'LangChain', 'OpenAI', 'Hugging Face', 'Agentic AI'],
  },
  {
    label: 'Web',
    items: ['React', 'Next.js', 'Redux', 'Node', 'Express', 'Rails', 'GraphQL', 'FastAPI'],
  },
  { label: 'Data', items: ['PostgreSQL', 'MongoDB', 'ChromaDB', 'Redis'] },
  {
    label: 'Cloud / DevOps',
    items: ['AWS Lambda', 'API Gateway', 'SES', 'Secrets Manager', 'Docker', 'CI/CD', 'Git'],
  },
  { label: 'Lab Informatics', items: ['Pipeline Pilot', 'iLab'] },
]

export const sections: Section[] = [
  {
    id: 'hero',
    landmark: 'Start Garage',
    title: 'Shaik Sameer Ahamad',
    subtitle: profile.headline,
    kind: 'garage',
    color: '#ffb86b',
    bullets: [
      profile.summary,
      'Drive to each landmark to discover a section — 8 to find in total.',
    ],
  },
  {
    id: 'sanofi',
    landmark: 'Sanofi Lab Tower',
    title: 'Sanofi',
    subtitle: 'Software Developer · Lab Informatics',
    period: 'Aug 2026 – Present',
    kind: 'labTower',
    color: '#7c6cf2',
    bullets: [
      'Delivered 2 Lucullus–iLab features that decouple getting results from activity-task completion.',
      'Built ~10 UI screens (AI Orchestration V8 and the 6-screen External Tool Analysis), backed by unit and UAT tests.',
      'Took end-to-end ownership of Lucullus and BIOVIA Pipeline Pilot within 3 months of joining.',
      'Resolved 1 production and 1 development incident under urgency.',
      'AI agent POC: Outlook email → Jira ticket creation and auto-assignment.',
      'Wrote AIOM interface documentation and brought 8 technical documents up to date.',
      'Worked with BIOVIA, the AIMS vendor team and the AIOM team to clear delivery blockers.',
    ],
  },
  {
    id: 'observatory',
    landmark: 'Gen-AI Observatory',
    title: 'TCS · Align Tech IDS (Gen-AI)',
    subtitle: 'Software Developer',
    period: 'June 2023 – July 2026',
    kind: 'observatory',
    color: '#3fb6c9',
    bullets: [
      'RAG pipeline on ChromaDB with keyword + semantic search, crawling and SERP APIs — 92%+ retrieval accuracy.',
      'AI chat interface (React, FastAPI, OpenAI) that scaled support capacity 3× at low latency.',
      'Document chunking, semantic embeddings and context-aware prompting for faster, more relevant answers.',
      'Deep-learning OCR and transcription — 50% better extraction accuracy.',
      'Streamlit interface for document upload, metadata tagging and search.',
    ],
  },
  {
    id: 'webstore',
    landmark: 'Webstore Market',
    title: 'TCS · Align Tech Webstore (Full-Stack)',
    subtitle: 'Software Developer',
    period: 'June 2023 – July 2026',
    kind: 'market',
    color: '#f2728c',
    bullets: [
      'Microservices for Project Inspiration — 10,000+ orders in 20 days.',
      'Event-driven, high-availability subscription platform with a modular React UI.',
      'RedisJSON caching + RedisSearch — page load cut from 2s to 0.1s.',
      'Rails + Delayed Job report delivery — 90% less manual effort.',
      'Migrated 80% of the frontend from Vanilla JS to Next.js + TypeScript, with Jest tests.',
      'Custom React hooks that cut component code duplication by 40%.',
      'Delivered 20+ SQL reports for sales, operations and finance.',
    ],
  },
  {
    id: 'skills',
    landmark: 'Skills Workshop',
    title: 'Skills',
    subtitle: 'Collect the power-up cubes on the road here!',
    kind: 'workshop',
    color: '#5cc98a',
    skills: skillGroups,
  },
  {
    id: 'trophies',
    landmark: 'Trophy Park',
    title: 'Achievements',
    kind: 'trophyPark',
    color: '#f2c94c',
    bullets: [
      'AWS Certified AI Practitioner — in progress.',
      'React Front-End Developer certification — Edureka.',
      'Node.js certification — Edureka.',
      "Led a team shortlisted for IIT Bombay's TIH-IoT CHANAKYA Graduate Internship Program (2021–22).",
      'Core member and technical content speaker, Google Developer Student Clubs (GVP-AI).',
    ],
  },
  {
    id: 'campus',
    landmark: 'University Campus',
    title: 'Education',
    subtitle: 'B.Tech, Computer Science & Engineering',
    period: '2019 – 2023',
    kind: 'campus',
    color: '#6fa8ff',
    bullets: [
      'Gayatri Vidya Parishad College of Engineering (A), Visakhapatnam.',
      'CGPA: 8.5 / 10.',
    ],
  },
  {
    id: 'contact',
    landmark: 'Post Office',
    title: "Let's talk",
    subtitle: 'Open to interesting AI + full-stack work.',
    kind: 'postOffice',
    color: '#ff8f5a',
    links: [
      { label: 'Email', href: `mailto:${profile.email}` },
      { label: 'LinkedIn', href: profile.linkedin },
      { label: 'LeetCode', href: profile.leetcode },
      { label: 'Download Resume', href: profile.resume, download: true },
    ],
  },
]
