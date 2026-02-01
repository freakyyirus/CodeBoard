// Enhanced Error Handling Middleware
// Integrates with typed errors, logger, and request IDs

import { Request, Response, NextFunction } from 'express';
import { AppError, RateLimitError } from '../utils/errors';
import logger from '../utils/logger';

/**
 * Global error handler
 * - Safe messages for clients
 * - Detailed logs for server
 * - Request ID correlation
 */
export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    const requestId = req.requestId;

    // Handle known operational errors
    if (err instanceof AppError) {
        // Log at appropriate level
        if (err.statusCode >= 500) {
            logger.error(err.message, err, { code: err.code }, requestId);
        } else {
            logger.warn(err.message, { code: err.code, details: err.details }, requestId);
        }

        // Rate limit specific headers
        if (err instanceof RateLimitError) {
            res.setHeader('Retry-After', err.retryAfter.toString());
        }

        const errorResponse: Record<string, unknown> = {
            message: err.message,
            code: err.code,
        };
        if (err.details !== undefined) {
            errorResponse.details = err.details;
        }

        res.status(err.statusCode).json({
            success: false,
            error: errorResponse,
            requestId,
        });
        return;
    }

    // Handle Prisma errors
    if (err.name === 'PrismaClientKnownRequestError') {
        logger.error('Database error', err, undefined, requestId);
        res.status(500).json({
            success: false,
            error: {
                message: 'A database error occurred',
                code: 'DATABASE_ERROR',
            },
            requestId,
        });
        return;
    }

    // Handle JSON parse errors
    if (err instanceof SyntaxError && 'body' in err) {
        logger.warn('Invalid JSON in request body', undefined, requestId);
        res.status(400).json({
            success: false,
            error: {
                message: 'Invalid JSON in request body',
                code: 'INVALID_JSON',
            },
            requestId,
        });
        return;
    }

    // Unknown errors - log full details, return safe message
    logger.error('Unhandled error', err, undefined, requestId);

    res.status(500).json({
        success: false,
        error: {
            message: 'An unexpected error occurred',
            code: 'INTERNAL_ERROR',
        },
        requestId,
    });
}

/**
 * 404 Not Found handler
 */
export function notFoundHandler(req: Request, res: Response): void {
    const requestId = req.requestId;

    logger.warn(`Route not found: ${req.method} ${req.path}`, undefined, requestId);

    res.status(404).json({
        success: false,
        error: {
            message: `Route ${req.method} ${req.path} not found`,
            code: 'NOT_FOUND',
        },
        requestId,
    });
}

/**
 * Async handler wrapper to catch async errors
 */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
