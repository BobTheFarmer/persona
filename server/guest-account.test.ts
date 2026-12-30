import assert from "node:assert/strict";
import test from "node:test";
import { isGuestId, GUEST_TTL_MS } from "@shared/guest";

test("temporary identity namespace never matches normal account ids", () => {
  assert.equal(isGuestId("guest-698c8174-597a-4fce-8651-f512ea14d4fa"), true);
  for (const id of [undefined, "698c8174-597a-4fce-8651-f512ea14d4fa", "guest-admin", "guest-", "guest-foo"]) {
    assert.equal(isGuestId(id), false);
  }
  assert.equal(GUEST_TTL_MS, 4 * 60 * 60 * 1000);
});
