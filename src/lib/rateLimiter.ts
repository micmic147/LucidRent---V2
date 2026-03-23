/**
 * Simple client-side rate limiter to prevent UI-driven spam.
 * NOT a security boundary — real enforcement is server-side.
 * This only reduces frivolous repeated requests.
 */
const attempts = new Map<string, number[]>();

export function isRateLimited(
  action: string,
  maxAttempts: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const timestamps = attempts.get(action) ?? [];
  const recent = timestamps.filter((t) => now - t < windowMs);

  if (recent.length >= maxAttempts) {
    return true;
  }

  recent.push(now);
  attempts.set(action, recent);
  return false;
}

/** Convenience: 5 attempts per 60 seconds */
export function rateLimitAuth(action: string): boolean {
  return isRateLimited(action, 5, 60_000);
}

/** Convenience: 3 attempts per 60 seconds for invites */
export function rateLimitInvite(): boolean {
  return isRateLimited("invite", 3, 60_000);
}

/** Convenience: 2 attempts per 120 seconds for password reset / resend */
export function rateLimitResend(): boolean {
  return isRateLimited("resend", 2, 120_000);
}
