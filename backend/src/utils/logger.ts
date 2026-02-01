// Structured Logger for CodeBoard API
// Request ID correlation, JSON format, log levels

import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

// Extend Express Request to include requestId
declare global {
    namespace Express {
        interface Request {
            requestId: string;
        }
    }
}

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
    timestamp: string;
    level: LogLevel;
    requestId?: string;
    message: string;
    data?: unknown;
    error?: {
        name: string;
        message: string;
        stack?: string;
    };
}

/**
 * Create a structured log entry
 */
function createLogEntry(
    level: LogLevel,
    message: string,
    data?: unknown,
    requestId?: string,
    error?: Error
): LogEntry {
    const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message,
    };

    if (requestId) entry.requestId = requestId;
    if (data) entry.data = data;
    if (error) {
        entry.error = {
            name: error.name,
            message: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        };
    }

    return entry;
}

/**
 * Output log entry (console in dev, JSON in prod)
 */
function output(entry: LogEntry): void {
    const isDev = process.env.NODE_ENV === 'development';

    if (isDev) {
        const prefix = entry.requestId ? `[${entry.requestId.slice(0, 8)}]` : '';
        const levelColors: Record<LogLevel, string> = {
            info: '\x1b[36m',   // cyan
            warn: '\x1b[33m',   // yellow
            error: '\x1b[31m',  // red
            debug: '\x1b[90m',  // gray
        };
        const reset = '\x1b[0m';

        console.log(
            `${levelColors[entry.level]}${entry.level.toUpperCase()}${reset} ${prefix} ${entry.message}`,
            entry.data ? entry.data : '',
            entry.error ? `\n${entry.error.stack}` : ''
        );
    } else {
        console.log(JSON.stringify(entry));
    }
}

/**
 * Logger object with methods for each level
 */
export const logger = {
    info: (message: string, data?: unknown, requestId?: string) => {
        output(createLogEntry('info', message, data, requestId));
    },

    warn: (message: string, data?: unknown, requestId?: string) => {
        output(createLogEntry('warn', message, data, requestId));
    },

    error: (message: string, error?: Error, data?: unknown, requestId?: string) => {
        output(createLogEntry('error', message, data, requestId, error));
    },

    debug: (message: string, data?: unknown, requestId?: string) => {
        if (process.env.NODE_ENV === 'development') {
            output(createLogEntry('debug', message, data, requestId));
        }
    },
};

/**
 * Middleware to attach request ID and log requests
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
    // Generate unique request ID
    req.requestId = randomUUID();

    // Set response header for tracing
    res.setHeader('X-Request-ID', req.requestId);

    // Log request start
    const start = Date.now();

    logger.info(`${req.method} ${req.path}`, {
        method: req.method,
        path: req.path,
        query: Object.keys(req.query).length > 0 ? req.query : undefined,
    }, req.requestId);

    // Log response on finish
    res.on('finish', () => {
        const duration = Date.now() - start;
        const level = res.statusCode >= 400 ? 'warn' : 'info';

        logger[level](`${req.method} ${req.path} ${res.statusCode} ${duration}ms`, {
            statusCode: res.statusCode,
            duration,
        }, req.requestId);
    });

    next();
}

export default logger;
