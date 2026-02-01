// Validation Middleware using Zod
// Clear, human-readable validation errors

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ValidationError } from '../utils/errors';

/**
 * Format Zod errors into human-readable messages
 */
function formatZodErrors(error: z.ZodError): { field: string; message: string }[] {
    return error.issues.map((issue) => ({
        field: issue.path.join('.') || 'input',
        message: issue.message,
    }));
}

/**
 * Validate request body against a Zod schema
 */
export function validateBody<T>(schema: z.ZodType<T>) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            const result = schema.parse(req.body);
            req.body = result; // Replace with validated/transformed data
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                const details = formatZodErrors(error);
                throw new ValidationError('Please check your input and try again', details);
            }
            throw error;
        }
    };
}

/**
 * Validate request query params against a Zod schema
 */
export function validateQuery<T>(schema: z.ZodType<T>) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            const result = schema.parse(req.query);
            req.query = result as typeof req.query;
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                const details = formatZodErrors(error);
                throw new ValidationError('Invalid query parameters', details);
            }
            throw error;
        }
    };
}

/**
 * Validate request params against a Zod schema
 */
export function validateParams<T>(schema: z.ZodType<T>) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            const result = schema.parse(req.params);
            req.params = result as typeof req.params;
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                const details = formatZodErrors(error);
                throw new ValidationError('Invalid route parameters', details);
            }
            throw error;
        }
    };
}

// Common validation schemas

export const schemas = {
    uuid: z.string().uuid('Invalid ID format'),

    email: z.string().email('Please enter a valid email address'),

    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(100, 'Password is too long'),

    username: z
        .string()
        .min(3, 'Username must be at least 3 characters')
        .max(30, 'Username must be 30 characters or less')
        .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),

    pagination: z.object({
        page: z.coerce.number().int().positive().default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
    }),
};
