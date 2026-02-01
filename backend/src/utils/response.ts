// API Response Utilities

import { Response } from 'express';
import { ApiResponse, PaginatedResponse, ValidationError } from '../types';

/**
 * Send a success response
 */
export function sendSuccess<T>(
    res: Response,
    data: T,
    message: string = 'Success',
    statusCode: number = 200
): Response {
    const response: ApiResponse<T> = {
        success: true,
        message,
        data,
    };
    return res.status(statusCode).json(response);
}

/**
 * Send a created response (201)
 */
export function sendCreated<T>(
    res: Response,
    data: T,
    message: string = 'Created successfully'
): Response {
    return sendSuccess(res, data, message, 201);
}

/**
 * Send an error response
 */
export function sendError(
    res: Response,
    message: string,
    statusCode: number = 500,
    error?: string
): Response {
    const response: ApiResponse = {
        success: false,
        message,
        error,
    };
    return res.status(statusCode).json(response);
}

/**
 * Send a validation error response
 */
export function sendValidationError(
    res: Response,
    errors: ValidationError[],
    message: string = 'Validation failed'
): Response {
    const response: ApiResponse = {
        success: false,
        message,
        errors,
    };
    return res.status(400).json(response);
}

/**
 * Send a not found response
 */
export function sendNotFound(
    res: Response,
    resource: string = 'Resource'
): Response {
    return sendError(res, `${resource} not found`, 404);
}

/**
 * Send an unauthorized response
 */
export function sendUnauthorized(
    res: Response,
    message: string = 'Unauthorized'
): Response {
    return sendError(res, message, 401);
}

/**
 * Send a forbidden response
 */
export function sendForbidden(
    res: Response,
    message: string = 'Access denied'
): Response {
    return sendError(res, message, 403);
}

/**
 * Send a paginated response
 */
export function sendPaginated<T>(
    res: Response,
    items: T[],
    total: number,
    page: number,
    pageSize: number,
    message: string = 'Success'
): Response {
    const paginatedData: PaginatedResponse<T> = {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
    return sendSuccess(res, paginatedData, message);
}
