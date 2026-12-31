import { resolveReturnTo } from "./redirect.js";

export function handleSignInCallback({ userId, returnTo }) {
  if (!userId) {
    return { status: 401, location: "/login" };
  }
  return {
    status: 302,
    location: resolveReturnTo(returnTo),
  };
}
