import type { NextFunction, Request, Response } from 'express';

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

type RateLimitOptions = {
  windowMs: number;
  maxRequests: number;
  message: string;
};

// Process-local protection for single-instance deployments; use shared storage when scaling horizontally.
const createIpRateLimiter = ({ windowMs, maxRequests, message }: RateLimitOptions) => {
  const attempts = new Map<string, RateLimitEntry>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const key = req.ip || 'unknown';
    for (const [entryKey, entry] of attempts) {
      if (entry.resetAt <= now) {
        attempts.delete(entryKey);
      }
    }

    const entry = attempts.get(key) ?? { count: 0, resetAt: now + windowMs };
    entry.count += 1;
    attempts.set(key, entry);

    if (entry.count > maxRequests) {
      res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ success: false, message });
    }

    return next();
  };
};

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const loginRateLimit = createIpRateLimiter({
  windowMs: FIFTEEN_MINUTES,
  maxRequests: 20,
  message: 'Too many login attempts. Please try again later.',
});

export const registrationRateLimit = createIpRateLimiter({
  windowMs: FIFTEEN_MINUTES,
  maxRequests: 10,
  message: 'Too many registration attempts. Please try again later.',
});

export const contactRateLimit = createIpRateLimiter({
  windowMs: FIFTEEN_MINUTES,
  maxRequests: 10,
  message: 'Too many contact requests. Please try again later.',
});