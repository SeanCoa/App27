export const APPLICATION_STATUSES = [
  "saved",
  "drafted",
  "applying",
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "skipped",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type Experience = {
  title: string;
  org: string;
  dates: string;
  bullets: string[];
};

export type Project = {
  name: string;
  summary: string;
};

export type Profile = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  school: string;
  degree: string;
  graduation: string;
  gpa: string;
  workAuth: string;
  sponsorship: string;
  linkedin: string;
  github: string;
  website: string;
  skills: string[];
  interests: string[];
  preferredLocations: string[];
  term: string;
  resumeText: string;
  experiences: Experience[];
  projects: Project[];
};

export type Listing = {
  id: string;
  company: string;
  title: string;
  category: string;
  locations: string[];
  terms: string[];
  degrees: string[];
  url: string;
  companyUrl: string;
  postedAt: number;
  updatedAt: number;
  sponsorship: string;
};

export type MatchResult = {
  score: number;
  reasons: string[];
  undergradFriendly: boolean;
};

export type RankedListing = Listing & MatchResult;

export type Packet = {
  listingId: string;
  coverLetter: string;
  whyCompany: string;
  whyRole: string;
  relevantExperience: string;
  shortAnswers: { question: string; answer: string }[];
  clipboardText: string;
  generatedAt: string;
};

export type Application = {
  listingId: string;
  status: ApplicationStatus;
  packet: Packet | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
  listing?: RankedListing;
};
