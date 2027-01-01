export const ALLOWED_HOSTS = new Set([
  "app.acme.example",
  "docs.acme.example",
]);

export const DEFAULT_REDIRECT = "/dashboard";

const MAX_DECODE_PASSES = 3;
const UNSAFE_CHARS = /[\x00-\x1f\x7f\\]/;

function isSafeRelativePath(value) {
  return (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !UNSAFE_CHARS.test(value)
  );
}

function isSafeRelativePathWhenDecoded(value) {
  let current = value;
  for (let i = 0; i < MAX_DECODE_PASSES; i++) {
    let next;
    try {
      next = decodeURIComponent(current);
    } catch {
      // A literal "%" left by an earlier pass (e.g. "%25") is not a bypass.
      return i > 0;
    }
    if (next === current) {
      return true;
    }
    current = next;
    if (!isSafeRelativePath(current)) {
      return false;
    }
  }
  return true;
}

function isAllowedAbsoluteUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    url.username === "" &&
    url.password === "" &&
    ALLOWED_HOSTS.has(url.hostname)
  );
}

export function resolveReturnTo(returnTo) {
  if (!returnTo || typeof returnTo !== "string") {
    return DEFAULT_REDIRECT;
  }
  if (UNSAFE_CHARS.test(returnTo)) {
    return DEFAULT_REDIRECT;
  }
  if (returnTo.startsWith("/")) {
    return isSafeRelativePath(returnTo) &&
      isSafeRelativePathWhenDecoded(returnTo)
      ? returnTo
      : DEFAULT_REDIRECT;
  }
  return isAllowedAbsoluteUrl(returnTo) ? returnTo : DEFAULT_REDIRECT;
}
