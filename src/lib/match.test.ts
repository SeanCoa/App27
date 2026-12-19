import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isUndergradFriendly, matchesTerm, scoreListing } from "./match.ts";
import { DEFAULT_PROFILE } from "./profile.ts";
import type { Listing } from "./types.ts";

const base: Listing = {
  id: "1",
  company: "IMC Trading",
  title: "Machine Learning Research Intern",
  category: "AI/ML/Data",
  locations: ["Chicago, IL"],
  terms: ["Summer 2027"],
  degrees: ["Bachelor's"],
  url: "https://example.com/job",
  companyUrl: "",
  postedAt: Math.floor(Date.now() / 1000) - 86400,
  updatedAt: Math.floor(Date.now() / 1000),
  sponsorship: "Other",
};

describe("matching", () => {
  it("treats bachelor listings as undergrad friendly", () => {
    assert.equal(isUndergradFriendly(base), true);
  });

  it("filters PhD-only titles", () => {
    assert.equal(
      isUndergradFriendly({ ...base, title: "Research Scientist Intern - PhD", degrees: ["PhD"] }),
      false,
    );
  });

  it("keeps Summer 2027 and N/A terms", () => {
    assert.equal(matchesTerm(base, "Summer 2027"), true);
    assert.equal(matchesTerm({ ...base, terms: ["N/A"] }, "Summer 2027"), false);
    assert.equal(matchesTerm({ ...base, terms: ["Fall 2026"] }, "Summer 2027"), false);
  });

  it("scores a Chicago ML internship highly", () => {
    const result = scoreListing(base, DEFAULT_PROFILE);
    assert.ok(result.score >= 70);
    assert.ok(result.reasons.some((reason) => reason.includes("Chicago")));
    assert.equal(result.reasons.some((reason) => reason.includes("Mentions C")), false);
  });
});
