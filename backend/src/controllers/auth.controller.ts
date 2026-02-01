// Authentication Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as authService from '../services/auth.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, firstName, lastName, username } = req.body;

    // Basic validation
    if (!email || !password || !firstName || !lastName || !username) {
        return sendError(res, 'All fields are required', 400);
    }

    const result = await authService.registerUser({
        email,
        password,
        firstName,
        lastName,
        username,
    });

    return sendCreated(res, result, 'Registration successful');
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return sendError(res, 'Email and password are required', 400);
    }

    const result = await authService.loginUser({ email, password });

    return sendSuccess(res, result, 'Login successful');
});

/**
 * POST /api/auth/refresh
 */
export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return sendError(res, 'Refresh token is required', 400);
    }

    const tokens = await authService.refreshAccessToken(refreshToken);

    return sendSuccess(res, tokens, 'Token refreshed');
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (refreshToken) {
        await authService.logoutUser(refreshToken);
    }

    return sendSuccess(res, null, 'Logged out successfully');
});

/**
 * POST /api/auth/logout-all
 * Requires authentication
 */
export const logoutAll = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    await authService.logoutAllDevices(userId);

    return sendSuccess(res, null, 'Logged out from all devices');
});

/**
 * GET /api/auth/me
 * Requires authentication
 */
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const user = await authService.getCurrentUser(userId);

    return sendSuccess(res, user, 'User retrieved');
});

/**
 * POST /api/auth/change-password
 * Requires authentication
 */
export const changePassword = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return sendError(res, 'Current and new password are required', 400);
    }

    await authService.changePassword(userId, currentPassword, newPassword);

    return sendSuccess(res, null, 'Password changed successfully. Please login again.');
});
