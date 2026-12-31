export const ALLOWED_HOSTS = new Set([
  "app.acme.example",
  "docs.acme.example",
]);

export const DEFAULT_REDIRECT = "/dashboard";

// Vulnerable implementation: naive startsWith("/") allows //evil.com and /\evil.com
export function resolveReturnTo(returnTo) {
  if (!returnTo || typeof returnTo !== "string") {
    return DEFAULT_REDIRECT;
  }
  if (returnTo.startsWith("/")) {
    return returnTo;
  }
  return returnTo;
}
