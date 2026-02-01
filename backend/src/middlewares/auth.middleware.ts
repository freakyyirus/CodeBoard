// Authentication Middleware

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { sendUnauthorized } from '../utils/response';

/**
 * Require authentication - validates JWT and attaches user to request
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        sendUnauthorized(res, 'No authorization header provided');
        return;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        sendUnauthorized(res, 'Invalid authorization format. Use: Bearer <token>');
        return;
    }

    const token = parts[1];
    const payload = verifyAccessToken(token);

    if (!payload) {
        sendUnauthorized(res, 'Invalid or expired token');
        return;
    }

    // Attach user info to request
    req.user = payload;
    next();
}

/**
 * Optional authentication - attaches user if token present, but doesn't require it
 */
export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        next();
        return;
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        next();
        return;
    }

    const token = parts[1];
    const payload = verifyAccessToken(token);

    if (payload) {
        req.user = payload;
    }

    next();
}

// Alias for backward compatibility
export const authenticate = requireAuth;

