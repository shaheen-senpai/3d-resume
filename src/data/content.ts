// All real content lives here. Items flagged `placeholder: true` are
// scaffolds Shaheen fills in — they render with an explicit "to fill" state
// so nothing fabricated ever ships as if it were real.

export const profile = {
  name: 'Shaheen Siddique',
  fullName: 'Shaheen Siddique N',
  role: 'Software Developer',
  company: 'KeyValue Software Systems',
  location: 'Kochi, Kerala — India',
  ethos: 'It’s not just about coding. It’s about turning ideas into things that ship.',
  intro:
    'I build the parts users never see and feel the whole time — production backends, the APIs underneath product teams, the systems that hold up when traffic does.',
  email: 'shaheen50053@gmail.com',
  socials: [
    { label: 'GitHub', handle: '@shaheen-senpai', href: 'https://github.com/shaheen-senpai' },
    {
      label: 'LinkedIn',
      handle: 'in/shaheen-siddique',
      href: 'https://www.linkedin.com/in/shaheen-siddique-n',
    },
    { label: 'Email', handle: 'shaheen50053@gmail.com', href: 'mailto:shaheen50053@gmail.com' },
  ],
} as const

export const about = {
  lead: 'A maker, not just a coder.',
  body: [
    'I’m a software developer at KeyValue Software Systems in Kochi, where I work on production backends for product teams — the unglamorous, load-bearing layer that decides whether a product feels solid.',
    'I came up the way I like best: building. Hackathons, side projects, a college stretch deep in machine learning and data, then real systems work in Ruby on Rails and Python. Innovation is the part I chase; grasping every new corner of the stack is the part I can’t help.',
  ],
} as const

export type TimelineEntry = {
  year: string
  title: string
  org: string
  body: string
  tags: string[]
}

export const timeline: TimelineEntry[] = [
  {
    year: '2025 — now',
    title: 'Production backend engineering',
    org: 'KeyValue Software Systems',
    body: 'Shipping product backends across two client engagements — designing APIs and data models, learning Ruby on Rails in anger, and keeping Python/Postgres services honest under real usage.',
    tags: ['Ruby on Rails', 'Python', 'PostgreSQL', 'APIs'],
  },
  {
    year: '2025',
    title: 'Thunderbolts — vibe hackathon',
    org: 'KeyValue',
    body: 'Internal hackathon build, end to end and against the clock. The kind of constraint that teaches you what actually matters in a system and what’s just ceremony.',
    tags: ['TypeScript', 'Python', 'Rapid build'],
  },
  {
    year: '2024',
    title: 'Engineering training + Keycode24',
    org: 'KeyValue',
    body: 'Joined KeyValue and went through full-stack training — frontend and backend, TypeScript and Node — then put it to use at the Keycode24 hackathon with team neural_nomads.',
    tags: ['TypeScript', 'Node.js', 'Full-stack'],
  },
  {
    year: '2023',
    title: 'Web dev + the ML years',
    org: 'Trizwit · MACE',
    body: 'Built web products on the Fastn framework at Trizwit while finishing a CS degree heavy on machine learning and data analysis — question generation with LLMs, news aggregation, prediction models.',
    tags: ['Fastn', 'FastAPI', 'Machine Learning'],
  },
  {
    year: '2021',
    title: 'Where it started',
    org: 'Competitive programming',
    body: 'C++, contest problems, and a Hacktoberfest habit. The reps that made everything after feel approachable.',
    tags: ['C++', 'Algorithms', 'Open source'],
  },
]

import type { ShapeId } from '../three/shapes'

export type Project = {
  id: string
  name: string
  kind: string
  year: string
  blurb: string
  stack: string[]
  href?: string
  placeholder?: boolean
  // the structure the Data-Core morphs into for this project
  shape: ShapeId
  // one-line architecture note shown on the project's deep-dive level
  architecture: string
  // case-study fields
  problem: string
  approach: string
  outcome: string
}

export const projects: Project[] = [
  {
    id: 'kv-1',
    name: 'KeyValue engagement — project one',
    kind: 'Client product · Backend',
    year: '2025',
    blurb: 'A production backend Shaheen owns at KeyValue. Fill in with the real story.',
    stack: ['Ruby on Rails', 'PostgreSQL'],
    placeholder: true,
    shape: 'table',
    architecture: 'Rails services over a relational Postgres store.',
    problem: 'What was the product, who was it for, and what was hard about the backend?',
    approach: 'Your role, the architecture, the key decisions, the trade-offs you made.',
    outcome: 'Scale, performance, what shipped, what it unlocked for the team.',
  },
  {
    id: 'kv-2',
    name: 'KeyValue engagement — project two',
    kind: 'Client product · Backend',
    year: '2025',
    blurb: 'The second KeyValue engagement. Fill in with the real story.',
    stack: ['Python', 'PostgreSQL'],
    placeholder: true,
    shape: 'btree',
    architecture: 'Python services indexed for fast lookups over Postgres.',
    problem: 'What was the product, who was it for, and what was hard about the backend?',
    approach: 'Your role, the architecture, the key decisions, the trade-offs you made.',
    outcome: 'Scale, performance, what shipped, what it unlocked for the team.',
  },
  {
    id: 'thunderbolts',
    name: 'Thunderbolts',
    kind: 'Hackathon · Full-stack',
    year: '2025',
    blurb:
      'A from-scratch build for KeyValue’s internal “vibe” hackathon — shipped end to end under a hard deadline.',
    stack: ['TypeScript', 'Python', 'React'],
    href: 'https://github.com/shaheen-senpai/Thunderbolts',
    shape: 'network',
    architecture: 'A small service mesh wired together fast, front to back.',
    problem:
      'Take a loose brief and turn it into something demoable in hackathon time, without the runway to be precious about it.',
    approach:
      'Scoped hard to one sharp idea, split the build front-to-back, and leaned on rapid TypeScript + Python plumbing to get to a working loop fast.',
    outcome: 'A complete, demoable build delivered inside the hackathon window.',
  },
  {
    id: 'newsai',
    name: 'NewsAI',
    kind: 'Side project · AI',
    year: '2023',
    blurb:
      'An AI-powered news aggregator that summarizes and surfaces what matters, built on top of LLMs.',
    stack: ['Next.js', 'FastAPI', 'Gemini', 'GPT-3.5'],
    shape: 'pipeline',
    architecture: 'A streaming pipeline: ingest → summarize → rank → serve.',
    problem:
      'News is noisy and repetitive. The goal: cut a firehose of articles down to the signal, fast.',
    approach:
      'A FastAPI backend orchestrating Gemini and GPT-3.5 for summarization and ranking, with a Next.js + Tailwind frontend for a clean reading surface.',
    outcome: 'A working aggregator that turns a feed into short, scannable briefings.',
  },
  {
    id: 'smartquest',
    name: 'SmartQuest',
    kind: 'Side project · AI',
    year: '2023',
    blurb:
      'Automatic question generation from source material using LLMs — turning any passage into a quiz.',
    stack: ['React', 'FastAPI', 'Firebase', 'GPT-3.5'],
    shape: 'scatter',
    architecture: 'Raw passages fanned out to an LLM, collected back as questions.',
    problem: 'Writing good practice questions by hand is slow. Could an LLM do it from raw text?',
    approach:
      'A FastAPI service wrapping GPT-3.5 for generation, Firebase for storage, and a React + Tailwind UI for authoring and review.',
    outcome: 'Generates usable questions from arbitrary input passages on demand.',
  },
]

export type SkillGroup = { label: string; items: string[] }

export const skills: SkillGroup[] = [
  { label: 'Backend', items: ['Ruby on Rails', 'Python', 'Node.js', 'FastAPI'] },
  { label: 'Data', items: ['PostgreSQL', 'Firebase', 'pandas', 'scikit-learn'] },
  { label: 'Frontend', items: ['TypeScript', 'React', 'Next.js', 'Fastn'] },
  { label: 'Foundations', items: ['C++', 'Machine Learning', 'Data Analysis', 'Git'] },
]

export const sections = [
  { id: 'hero', label: 'Top' },
  { id: 'about', label: 'About' },
  { id: 'arc', label: 'The Arc' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
] as const
