import type { Profile } from "./types";

export const DEFAULT_PROFILE: Profile = {
  fullName: "Sean Coath",
  email: "scoath@nd.edu",
  phone: "",
  location: "Skokie, IL",
  school: "University of Notre Dame",
  degree:
    "B.A. Computer Science (AI & Data Science), Applied/Computational Mathematics & Statistics, and Philosophy (Philosophy of Science & Mathematics)",
  graduation: "May 2029",
  gpa: "3.97 / 4.00",
  workAuth: "",
  sponsorship: "",
  linkedin: "https://www.linkedin.com/in/sean-coath/",
  github: "https://github.com/SeanCoa",
  website: "https://seancoa.github.io",
  skills: [
    "Python",
    "C",
    "HTML",
    "Linux",
    "Git",
    "LLM extraction pipelines",
    "prompt evaluation",
    "data visualization",
    "web scraping",
  ],
  interests: [
    "machine learning",
    "responsible AI",
    "data science",
    "NLP",
    "research",
  ],
  preferredLocations: ["Chicago, IL", "Remote", "South Bend, IN", "Illinois", "Skokie"],
  term: "Summer 2027",
  resumeText: [
    "Sean Coath — Notre Dame B.A. candidate, May 2029, GPA 3.97 / 4.00, Dean's List all semesters.",
    "Majors: Computer Science (AI & Data Science), Applied/Computational Mathematics & Statistics, Philosophy (Philosophy of Science & Mathematics). Glynn Family Honors.",
    "RISE AI Developer, DIAL Lab: Responsible, Inclusive, Safe, and Empowering AI platform with Dr. Nitesh Chawla; CEFE-AI consortium.",
    "Handshake AI Fellowship: LLM prompt evaluation and output review; 1000+ approved tasks; promoted to Task Reviewer.",
    "ND History: LLM extraction pipeline, geospatial database, validation layer, and web visualizations.",
    "Projects: Jeopardy-style quiz game over ~500,000 clues; golf simulation engine in C, X11, and Linux.",
    "Coursework: Data Structures, Systems Programming, Discrete Mathematics, Linear Algebra / Differential Equations, Calculus III; Algorithms, Computer Organization, and Probability in progress.",
  ].join("\n"),
  experiences: [
    {
      title: "RISE AI Developer",
      org: "Data Inference Analytics & Learning (DIAL) Lab, University of Notre Dame",
      dates: "August 2026 – Present",
      bullets: [
        "Conduct research to develop the RISE (Responsible, Inclusive, Safe, and Empowering) AI platform with Dr. Nitesh Chawla at Notre Dame's Lucy Institute.",
        "Contribute to the national CEFE-AI (Consortium for Evaluating Faith and Ethics in AI) project.",
      ],
    },
    {
      title: "Video Reinforcement Learning & Application Integration AI Training Specialist",
      org: "Handshake AI Fellowship",
      dates: "May 2026 – September 2026",
      bullets: [
        "Developed and evaluated domain-specific prompts to assess lingering performance weaknesses of LLMs.",
        "Analyzed LLM outputs for scientific accuracy, clarity, and depth in specialized subfields.",
        "Completed over 1000 approved tasks and was promoted to Task Reviewer for strong performance.",
      ],
    },
    {
      title: "Paid Research Assistant & Lead Technical Developer",
      org: "University of Notre Dame Department of History",
      dates: "May 2026 – September 2026",
      bullets: [
        "Built an interactive AI-powered GIS visualization of the history of science for an upcoming ND course, mapping careers, education paths, and networks of scientists.",
        "Engineered an LLM extraction pipeline (web scraping, Anthropic API, geocoding) that structures biographical entries into a geospatial database.",
        "Added an automated validation layer to flag errors, quantify extraction uncertainty, and keep records consistent.",
        "Architected a web-based HTML/JS framework to deploy the visualizations.",
      ],
    },
    {
      title: "Research Computing Scholar",
      org: "University of Notre Dame Center for Research Computing",
      dates: "Summer 2024",
      bullets: [
        "Designed technical architecture and a business proposal for an AI-driven college recommendation service.",
        "Collaborated with the ND Center for Research Computing and Argonne National Laboratory on data-intensive scientific modeling, distributed clusters, and enterprise systems.",
        "Researched ethical constraints of student data privacy when analyzing open-source educational datasets.",
      ],
    },
  ],
  projects: [
    {
      name: "Jeopardy!-Style Quiz Game",
      summary:
        "Python, Pygame, and gTTS game that scraped about 500,000 clues into a JSON dataset, with AI-generated voice playback and procedural animation.",
    },
    {
      name: "Golf Simulation Engine",
      summary:
        "Custom golf physics engine and dynamic level editor in C, X11, and Linux, with interactive obstacle placement.",
    },
  ],
};

export function normalizeProfile(input: Partial<Profile> | null | undefined): Profile {
  const base = { ...DEFAULT_PROFILE, ...(input ?? {}) };
  return {
    ...base,
    skills: asStringArray(base.skills, DEFAULT_PROFILE.skills),
    interests: asStringArray(base.interests, DEFAULT_PROFILE.interests),
    preferredLocations: asStringArray(
      base.preferredLocations,
      DEFAULT_PROFILE.preferredLocations,
    ),
    experiences: Array.isArray(base.experiences)
      ? base.experiences
      : DEFAULT_PROFILE.experiences,
    projects: Array.isArray(base.projects) ? base.projects : DEFAULT_PROFILE.projects,
  };
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  return value.map((item) => String(item).trim()).filter(Boolean);
}
