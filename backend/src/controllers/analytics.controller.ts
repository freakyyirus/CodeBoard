// Analytics Controller - Unified Scoring & Analytics

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as scoringService from '../services/scoring.service';
import * as userService from '../services/user.service';
import { sendSuccess } from '../utils/response';

/**
 * GET /api/analytics/scores
 * Get all scores for the current user
 */
export const getScores = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const scores = await scoringService.calculateUserScores(userId);

    return sendSuccess(res, scores, 'Scores retrieved');
});

/**
 * POST /api/analytics/refresh
 * Recalculate and update all scores
 */
export const refreshScores = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const scores = await scoringService.updateUserScores(userId);

    return sendSuccess(res, scores, 'Scores refreshed');
});

/**
 * GET /api/analytics/explanation
 * Get detailed explanation of how scores are calculated
 */
export const getScoreExplanation = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const explanation = await scoringService.getScoreExplanation(userId);

    return sendSuccess(res, explanation, 'Score explanation retrieved');
});

/**
 * GET /api/analytics/history
 * Get score history for charts
 */
export const getScoreHistory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const days = parseInt(req.query.days as string) || 30;

    const history = await userService.getScoreHistory(userId, days);

    return sendSuccess(res, history, 'Score history retrieved');
});

/**
 * GET /api/analytics/dashboard
 * Get comprehensive dashboard analytics
 */
export const getDashboardAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const [dashboardStats, scores] = await Promise.all([
        userService.getDashboardStats(userId),
        scoringService.calculateUserScores(userId),
    ]);

    return sendSuccess(res, {
        ...dashboardStats,
        detailedScores: scores,
    }, 'Dashboard analytics retrieved');
});

/**
 * GET /api/analytics/overview
 * Get quick overview for homepage
 */
export const getOverview = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const stats = await userService.getDashboardStats(userId);

    return sendSuccess(res, {
        scores: stats.scores,
        streaks: stats.streaks,
        quickStats: {
            problemsSolved: stats.stats.totalProblems,
            projectsBuilt: stats.stats.projectCount,
            contentPublished: stats.stats.contentCount,
        },
    }, 'Overview retrieved');
});
