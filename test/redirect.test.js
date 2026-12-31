import test from "node:test";
import assert from "node:assert/strict";
import { handleSignInCallback } from "../src/callback.js";
import { DEFAULT_REDIRECT } from "../src/redirect.js";

test("allows relative path on callback", () => {
  const res = handleSignInCallback({ userId: "u1", returnTo: "/settings/profile" });
  assert.equal(res.status, 302);
  assert.equal(res.location, "/settings/profile");
});

test("falls back to default when returnTo is omitted", () => {
  const res = handleSignInCallback({ userId: "u1" });
  assert.equal(res.location, DEFAULT_REDIRECT);
});
