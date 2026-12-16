// Self-check for the shared validation layer (no network, no Groq key needed).
// Run: npm test
import assert from "node:assert";
import { validateInput, validateResult } from "../lib/generate.ts";

const goodInput = { projectName: "Midnight Monsoon", topic: "rain drive indie song", contentType: "Music Video", tone: "Cinematic", targetAudience: "18-34", language: "English", seoKeywords: "" };
assert.equal(validateInput(goodInput), null);
assert.match(validateInput({ ...goodInput, projectName: " " }) ?? "", /required/);
assert.match(validateInput({ ...goodInput, topic: "x" }) ?? "", /at least 3/);
assert.match(validateInput({ ...goodInput, contentType: "Podcast" }) ?? "", /content type/);
assert.match(validateInput({ ...goodInput, topic: "a".repeat(601) }) ?? "", /too long/);

const titles = Array.from({ length: 10 }, (_, i) => ({ title: `Title ${i}`, reason: `Because ${i}` }));
const result = validateResult({
  titles: [...titles, titles[0]], // duplicate + extra must be deduped/truncated to 10
  description: "A description.",
  hashtags: ["IndiePop", "#nightdrive"],
  seoTags: ["indie pop"],
  thumbnailIdeas: [1, 2, 3].map((i) => ({ concept: `C${i}`, text: `T${i}`, visualDirection: `V${i}` })),
  socialCaption: "Out now!",
});
assert.equal(result.titles.length, 10);
assert.equal(result.thumbnailIdeas.length, 3);
assert.deepEqual(result.hashtags, ["#IndiePop", "#nightdrive"]);
assert.throws(() => validateResult({ titles: titles.slice(0, 9) }), /fewer than 10/);
assert.throws(() => validateResult(null), /malformed/);
console.log("self-check: all assertions passed (input validation, exactly-10 titles, 3 thumbnails, hashtag normalisation, malformed-output errors)");
