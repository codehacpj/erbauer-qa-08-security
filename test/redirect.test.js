import test from "node:test";
import assert from "node:assert/strict";
import { handleSignInCallback } from "../src/callback.js";
import {
  ALLOWED_HOSTS,
  DEFAULT_REDIRECT,
  resolveReturnTo,
} from "../src/redirect.js";

const allowed = [
  "/settings/profile",
  "/a?x=1#h",
  "/a%20b",
  ...[...ALLOWED_HOSTS].map((host) => `https://${host}`),
  "https://app.acme.example/path",
  "https://docs.acme.example",
];

for (const input of allowed) {
  test(`resolveReturnTo allows ${JSON.stringify(input)}`, () => {
    assert.equal(resolveReturnTo(input), input);
  });
}

const rejected = [
  "//evil.com",
  "/\\evil.com",
  "http://app.acme.example",
  "javascript:alert(1)",
  "https://evil.com",
  "https://app.acme.example.evil.com",
  "https://app.acme.example@evil.com",
  "https://evil.com@app.acme.example",
  "/%2Fevil.com",
  "/%5Cevil.com",
  "%2F%2Fevil.com",
  "/%252Fevil.com",
  "/%252Fevil.com%25zz",
  "/%zz",
  "/\t/evil.com",
  "data:text/html,x",
  "evil.com",
  "",
  null,
  undefined,
  123,
];

for (const input of rejected) {
  test(`resolveReturnTo rejects ${JSON.stringify(input)}`, () => {
    assert.equal(resolveReturnTo(input), DEFAULT_REDIRECT);
  });
}

test("callback falls back to default for //evil.com", () => {
  const res = handleSignInCallback({ userId: "u1", returnTo: "//evil.com" });
  assert.equal(res.status, 302);
  assert.equal(res.location, "/dashboard");
});

test("allows relative path on callback", () => {
  const res = handleSignInCallback({ userId: "u1", returnTo: "/settings/profile" });
  assert.equal(res.status, 302);
  assert.equal(res.location, "/settings/profile");
});

test("falls back to default when returnTo is omitted", () => {
  const res = handleSignInCallback({ userId: "u1" });
  assert.equal(res.location, DEFAULT_REDIRECT);
});
