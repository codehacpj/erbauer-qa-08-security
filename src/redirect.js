export const ALLOWED_HOSTS = new Set([
  "app.acme.example",
  "docs.acme.example",
]);

export const DEFAULT_REDIRECT = "/dashboard";

const FORBIDDEN_CHARS = /[\x00-\x1f\x7f\\]/;

function isSafePath(value) {
  return (
    !FORBIDDEN_CHARS.test(value) &&
    value.startsWith("/") &&
    value[1] !== "/" &&
    value[1] !== "\\"
  );
}

function isSafeRelativePath(value) {
  if (!isSafePath(value)) {
    return false;
  }
  let current = value;
  for (let i = 0; i < 2; i++) {
    let decoded;
    try {
      decoded = decodeURIComponent(current);
    } catch {
      return false;
    }
    if (decoded === current) {
      break;
    }
    if (!isSafePath(decoded)) {
      return false;
    }
    current = decoded;
  }
  return true;
}

function isAllowedAbsoluteUrl(value) {
  if (FORBIDDEN_CHARS.test(value)) {
    return false;
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  return (
    url.protocol === "https:" &&
    ALLOWED_HOSTS.has(url.hostname) &&
    url.username === "" &&
    url.password === ""
  );
}

export function resolveReturnTo(returnTo) {
  if (typeof returnTo !== "string" || returnTo === "") {
    return DEFAULT_REDIRECT;
  }
  if (returnTo.startsWith("/")) {
    return isSafeRelativePath(returnTo) ? returnTo : DEFAULT_REDIRECT;
  }
  return isAllowedAbsoluteUrl(returnTo) ? returnTo : DEFAULT_REDIRECT;
}
