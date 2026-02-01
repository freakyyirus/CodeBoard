// User Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as userService from '../services/user.service';
import { sendSuccess, sendError } from '../utils/response';

/**
 * GET /api/users/profile
 * Get current user's profile
 */
export const getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const user = await userService.getUserById(userId);

    return sendSuccess(res, user, 'Profile retrieved');
});

/**
 * GET /api/users/:username
 * Get public profile by username
 */
export const getPublicProfile = asyncHandler(async (req: Request, res: Response) => {
    const { username } = req.params;

    const user = await userService.getUserByUsername(username);

    return sendSuccess(res, user, 'Profile retrieved');
});

/**
 * PATCH /api/users/profile
 * Update current user's profile
 */
export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const updateData = req.body;

    // Remove fields that shouldn't be updated via this endpoint
    delete updateData.email;
    delete updateData.username;
    delete updateData.passwordHash;
    delete updateData.id;

    const user = await userService.updateProfile(userId, updateData);

    return sendSuccess(res, user, 'Profile updated');
});

/**
 * GET /api/users/dashboard
 * Get dashboard statistics
 */
export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const stats = await userService.getDashboardStats(userId);

    return sendSuccess(res, stats, 'Dashboard loaded');
});

/**
 * GET /api/users/score-history
 * Get score history for charts
 */
export const getScoreHistory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const days = parseInt(req.query.days as string) || 30;

    const history = await userService.getScoreHistory(userId, days);

    return sendSuccess(res, history, 'Score history retrieved');
});

/**
 * POST /api/users/platform-links
 * Add or update platform link
 */
export const upsertPlatformLink = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { platform, profileUrl, username } = req.body;

    if (!platform || !profileUrl) {
        return sendError(res, 'Platform and profile URL are required', 400);
    }

    await userService.upsertPlatformLink(userId, platform, profileUrl, username);

    return sendSuccess(res, null, 'Platform link updated');
});

/**
 * DELETE /api/users/platform-links/:platform
 * Remove platform link
 */
export const removePlatformLink = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { platform } = req.params;

    await userService.removePlatformLink(userId, platform);

    return sendSuccess(res, null, 'Platform link removed');
});

/**
 * GET /api/users/check-username/:username
 * Check if username is available
 */
export const checkUsername = asyncHandler(async (req: Request, res: Response) => {
    const { username } = req.params;
    const excludeUserId = req.user?.userId;

    const isAvailable = await userService.isUsernameAvailable(username, excludeUserId);

    return sendSuccess(res, { available: isAvailable }, 'Username check complete');
});

/**
 * PATCH /api/users/username
 * Update username
 */
export const updateUsername = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { username } = req.body;

    if (!username) {
        return sendError(res, 'Username is required', 400);
    }

    await userService.updateUsername(userId, username);

    return sendSuccess(res, null, 'Username updated');
});
