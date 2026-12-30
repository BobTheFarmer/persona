import assert from "node:assert/strict";
import test from "node:test";
import { previewClubs } from "./club-preview";

test("preview ranks real public clubs and filters categories", () => {
  const data = previewClubs("builder", "academic");
  assert.ok(data.clubs.length > 0);
  assert.ok(data.clubs.every(club => club.domain === "academic" && club.url?.startsWith("https://getinvolved.tamu.edu/")));
  assert.ok(data.clubs.some(club => club.title === "Aggie Coding Club"));
  assert.ok(data.clubs.every((club, i) => i === 0 || club.score <= data.clubs[i - 1].score));
});
test("changing the sample profile changes at least one ranking score", () => {
  const builders = previewClubs("builder").clubs;
  const community = previewClubs("community").clubs;
  assert.ok(builders.some(club => community.find(other => other.id === club.id)?.score !== club.score));
});
