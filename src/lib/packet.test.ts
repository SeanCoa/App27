import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPacket } from "./packet.ts";
import { DEFAULT_PROFILE } from "./profile.ts";
import type { Listing } from "./types.ts";

const listing: Listing = {
  id: "abc",
  company: "Capital One",
  title: "Data Science Intern",
  category: "AI/ML/Data",
  locations: ["Chicago, IL"],
  terms: ["Summer 2027"],
  degrees: ["Bachelor's"],
  url: "https://example.com/apply",
  companyUrl: "",
  postedAt: 1,
  updatedAt: 1,
  sponsorship: "Other",
};

describe("packet", () => {
  it("builds a tailored packet with clipboard text", () => {
    const packet = buildPacket(listing, DEFAULT_PROFILE);
    assert.equal(packet.listingId, "abc");
    assert.match(packet.coverLetter, /Capital One/);
    assert.match(packet.coverLetter, /Sean Coath/);
    assert.match(packet.coverLetter, /3\.97/);
    assert.match(packet.relevantExperience, /DIAL/);
    assert.match(packet.clipboardText, /COVER LETTER/);
    assert.ok(packet.shortAnswers.length >= 4);
  });
});
