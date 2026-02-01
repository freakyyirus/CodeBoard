// Typed Error Classes for CodeBoard API
// Safe client messages, detailed server logs

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly isOperational: boolean;
    public readonly code: string;
    public readonly details?: unknown;

    constructor(
        message: string,
        statusCode: number = 500,
        code: string = 'INTERNAL_ERROR',
        isOperational: boolean = true,
        details?: unknown
    ) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.code = code;
        this.details = details;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * 400 - Validation Error
 * Use when request data fails validation
 */
export class ValidationError extends AppError {
    constructor(message: string = 'Invalid request data', details?: unknown) {
        super(message, 400, 'VALIDATION_ERROR', true, details);
    }
}

/**
 * 401 - Authentication Error
 * Use when user is not authenticated
 */
export class AuthenticationError extends AppError {
    constructor(message: string = 'Authentication required') {
        super(message, 401, 'AUTHENTICATION_ERROR', true);
    }
}

/**
 * 403 - Authorization Error
 * Use when user lacks permission
 */
export class AuthorizationError extends AppError {
    constructor(message: string = 'You do not have permission to perform this action') {
        super(message, 403, 'AUTHORIZATION_ERROR', true);
    }
}

/**
 * 404 - Not Found Error
 * Use when resource doesn't exist
 */
export class NotFoundError extends AppError {
    constructor(resource: string = 'Resource') {
        super(`${resource} not found`, 404, 'NOT_FOUND', true);
    }
}

/**
 * 409 - Conflict Error
 * Use when resource already exists
 */
export class ConflictError extends AppError {
    constructor(message: string = 'Resource already exists') {
        super(message, 409, 'CONFLICT', true);
    }
}

/**
 * 429 - Rate Limit Error
 * Use when too many requests
 */
export class RateLimitError extends AppError {
    public readonly retryAfter: number;

    constructor(retryAfter: number = 60) {
        super('Too many requests. Please try again later.', 429, 'RATE_LIMIT_EXCEEDED', true);
        this.retryAfter = retryAfter;
    }
}

/**
 * 503 - AI Service Error
 * Use when AI service fails or times out
 */
export class AIServiceError extends AppError {
    constructor(message: string = 'AI service is temporarily unavailable') {
        super(message, 503, 'AI_SERVICE_ERROR', true);
    }
}

/**
 * 503 - External Service Error
 * Use when external APIs (GitHub, LeetCode) fail
 */
export class ExternalServiceError extends AppError {
    public readonly service: string;

    constructor(service: string, message?: string) {
        super(message || `${service} service is temporarily unavailable`, 503, 'EXTERNAL_SERVICE_ERROR', true);
        this.service = service;
    }
}
