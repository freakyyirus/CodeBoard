// Rate Limiting Middleware for CodeBoard API
// Protects auth, AI, and sync endpoints

import { Request, Response, NextFunction } from 'express';
import { RateLimitError } from '../utils/errors';

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

// In-memory store (replace with Redis in production for multi-instance)
const rateLimitStore = new Map<string, RateLimitEntry>();

interface RateLimitOptions {
    windowMs: number;      // Time window in milliseconds
    maxRequests: number;   // Max requests per window
    keyGenerator?: (req: Request) => string;  // Custom key generator
}

/**
 * Clean up expired entries periodically
 */
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
        if (entry.resetAt < now) {
            rateLimitStore.delete(key);
        }
    }
}, 60000); // Clean every minute

/**
 * Create rate limiter middleware
 */
export function createRateLimiter(options: RateLimitOptions) {
    const { windowMs, maxRequests, keyGenerator } = options;

    return (req: Request, res: Response, next: NextFunction): void => {
        // Generate key (default: IP + path)
        const key = keyGenerator
            ? keyGenerator(req)
            : `${req.ip}:${req.path}`;

        const now = Date.now();
        const entry = rateLimitStore.get(key);

        if (entry && entry.resetAt > now) {
            // Window still active
            entry.count++;

            if (entry.count > maxRequests) {
                const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
                res.setHeader('Retry-After', retryAfter.toString());
                res.setHeader('X-RateLimit-Limit', maxRequests.toString());
                res.setHeader('X-RateLimit-Remaining', '0');
                res.setHeader('X-RateLimit-Reset', entry.resetAt.toString());

                throw new RateLimitError(retryAfter);
            }

            res.setHeader('X-RateLimit-Remaining', (maxRequests - entry.count).toString());
        } else {
            // New window
            rateLimitStore.set(key, {
                count: 1,
                resetAt: now + windowMs,
            });
            res.setHeader('X-RateLimit-Remaining', (maxRequests - 1).toString());
        }

        res.setHeader('X-RateLimit-Limit', maxRequests.toString());
        next();
    };
}

// Pre-configured rate limiters

/**
 * Auth endpoints: 5 requests per minute
 * Prevents brute-force login attempts
 */
export const authRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 5,
    keyGenerator: (req) => `auth:${req.ip}`,
});

/**
 * AI endpoints: 10 requests per minute
 * Prevents abuse of expensive AI operations
 */
export const aiRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 10,
    keyGenerator: (req) => `ai:${req.ip}`,
});

/**
 * Sync endpoints: 2 requests per minute
 * Prevents excessive platform API calls
 */
export const syncRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 2,
    keyGenerator: (req) => `sync:${req.ip}`,
});

/**
 * General API: 100 requests per minute
 * Soft limit for general API usage
 */
export const generalRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 100,
});
