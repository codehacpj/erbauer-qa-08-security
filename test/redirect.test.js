import test from "node:test";
import assert from "node:assert/strict";
import { handleSignInCallback } from "../src/callback.js";
import { DEFAULT_REDIRECT, resolveReturnTo } from "../src/redirect.js";

test("allows relative path on callback", () => {
  const res = handleSignInCallback({ userId: "u1", returnTo: "/settings/profile" });
  assert.equal(res.status, 302);
  assert.equal(res.location, "/settings/profile");
});

test("falls back to default when returnTo is omitted", () => {
  const res = handleSignInCallback({ userId: "u1" });
  assert.equal(res.location, DEFAULT_REDIRECT);
});

test("falls back to default for protocol-relative returnTo on callback", () => {
  const res = handleSignInCallback({ userId: "u1", returnTo: "//evil.com" });
  assert.equal(res.status, 302);
  assert.equal(res.location, DEFAULT_REDIRECT);
});

for (const allowed of [
  "/settings/profile",
  "/a?b=c#d",
  "/a?x=%20",
  "https://app.acme.example/x",
  "https://docs.acme.example",
  "HTTPS://APP.ACME.EXAMPLE/x",
]) {
  test(`resolveReturnTo allows ${JSON.stringify(allowed)}`, () => {
    assert.equal(resolveReturnTo(allowed), allowed);
  });
}

const bypasses = [
  "//evil.com",
  "/\\evil.com",
  "\\\\evil.com",
  "https://evil.com",
  "http://app.acme.example",
  "javascript:alert(1)",
  "JaVaScRiPt:alert(1)",
  "data:text/html,x",
  "/%2Fevil.com",
  "/%5Cevil.com",
  "%2F%2Fevil.com",
  "/%252F%252Fevil.com",
  "/\t/evil.com",
  "https://app.acme.example@evil.com",
  "https://evil.com@app.acme.example",
  "https://app.acme.example.evil.com",
  "evil.com",
  "",
  null,
  123,
];

for (const input of bypasses) {
  test(`resolveReturnTo rejects ${JSON.stringify(input)}`, () => {
    assert.equal(resolveReturnTo(input), DEFAULT_REDIRECT);
  });
}
