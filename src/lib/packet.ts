import type { Listing, Packet, Profile } from "./types";

export function buildPacket(listing: Listing, profile: Profile): Packet {
  const location = listing.locations.join(", ") || "the listed location";
  const term = listing.terms[0] || profile.term;
  const topExperience = profile.experiences[0];
  const secondExperience = profile.experiences[1];
  const project = pickProject(listing, profile);
  const skills = profile.skills.slice(0, 6).join(", ");

  const coverLetter = [
    `Dear ${listing.company} Hiring Team,`,
    "",
    `I am writing to apply for the ${listing.title} role (${term}) in ${location}. I am pursuing a ${profile.degree} at ${profile.school}, graduating in ${profile.graduation}${profile.gpa ? ` with a ${profile.gpa} GPA` : ""}, and I want to spend the term building and evaluating machine learning systems that people can trust.`,
    "",
    topExperience
      ? `In my current work as ${topExperience.title} at ${topExperience.org}, ${lowercaseFirst(topExperience.bullets[0] ?? "I work on applied AI research")}`
      : `My recent work has focused on applied AI, data pipelines, and careful evaluation.`,
    secondExperience
      ? ` Earlier, as ${secondExperience.title} at ${secondExperience.org}, ${lowercaseFirst(secondExperience.bullets[0] ?? "I built production-minded data tools")}`
      : "",
    "",
    project
      ? `I also build independently. ${project.name}: ${project.summary}`
      : "",
    "",
    `I work in ${skills}. I would bring that mix of research care and shipping instinct to ${listing.company}, and I would be glad to talk about how I can contribute to the ${listing.title} team.`,
    "",
    "Thank you for your time,",
    profile.fullName,
    [profile.email, profile.phone, profile.website].filter(Boolean).join(" · "),
  ]
    .filter((line, index, lines) => !(line === "" && lines[index - 1] === ""))
    .join("\n")
    .trim();

  const whyCompany = `${listing.company} is hiring a ${listing.title} for ${term}. I am applying because the role sits at the intersection of machine learning, data, and real product or research constraints. I want to learn how ${listing.company} ships models and analyses, and I can contribute Python, evaluation discipline, and experience turning messy source material into structured data.`;

  const whyRole = `The ${listing.title} posting matches the work I have already been doing: LLM evaluation, extraction pipelines, and research tooling. I am looking for a ${term} internship where I can own a scoped ML or data problem, measure whether the result is actually better, and write down what failed.`;

  const relevantExperience = profile.experiences
    .map((experience) => {
      const bullets = experience.bullets.map((bullet) => `  - ${bullet}`).join("\n");
      return `${experience.title}, ${experience.org} (${experience.dates})\n${bullets}`;
    })
    .join("\n\n");

  const shortAnswers = [
    {
      question: "Why are you interested in this internship?",
      answer: `I want a ${term} internship where I can apply ${skills} to a real ${listing.title} problem at ${listing.company}. The posting is a fit for the ML evaluation and data-pipeline work I have already done at Notre Dame.`,
    },
    {
      question: `Why ${listing.company}?`,
      answer: `${listing.company} is hiring for ${listing.title} in ${location}. I want to learn how this team builds and checks models or analyses in production, and I can contribute careful evaluation, Python tooling, and research experience from Notre Dame.`,
    },
    {
      question: "Tell us about a relevant project or experience.",
      answer: secondExperience
        ? `${secondExperience.bullets.join(" ")} Tools: ${skills}.`
        : profile.resumeText,
    },
    {
      question: "What are your work authorization / sponsorship needs?",
      answer:
        [profile.workAuth, profile.sponsorship && `Sponsorship: ${profile.sponsorship}`]
          .filter(Boolean)
          .join(" ") ||
        "Please confirm work authorization and sponsorship on the Profile page before submitting.",
    },
    {
      question: "School, degree, and graduation",
      answer: `${profile.school}; ${profile.degree}; ${profile.graduation}${profile.gpa ? `; GPA ${profile.gpa}` : ""}`,
    },
    {
      question: "Contact",
      answer: [
        profile.fullName,
        profile.email,
        profile.phone,
        profile.location,
        profile.linkedin,
        profile.github,
        profile.website,
      ]
        .filter(Boolean)
        .join(" · "),
    },
  ];

  const packet: Packet = {
    listingId: listing.id,
    coverLetter,
    whyCompany,
    whyRole,
    relevantExperience,
    shortAnswers,
    clipboardText: "",
    generatedAt: new Date().toISOString(),
  };
  return { ...packet, clipboardText: clipboardFromPacket(listing, packet) };
}

export function clipboardFromPacket(listing: Listing, packet: Packet): string {
  return [
    `${listing.company} — ${listing.title}`,
    listing.url,
    "",
    "COVER LETTER",
    packet.coverLetter,
    "",
    "WHY THIS COMPANY",
    packet.whyCompany,
    "",
    "WHY THIS ROLE",
    packet.whyRole,
    "",
    "RELEVANT EXPERIENCE",
    packet.relevantExperience,
    "",
    "SHORT ANSWERS",
    ...packet.shortAnswers.map((item) => `${item.question}\n${item.answer}`),
  ].join("\n");
}

function pickProject(listing: Listing, profile: Profile) {
  const title = listing.title.toLowerCase();
  if (title.includes("research") || title.includes("nlp") || title.includes("llm") || title.includes("data")) {
    return profile.projects[0] ?? profile.projects[1];
  }
  return profile.projects[1] ?? profile.projects[0];
}

function lowercaseFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}
