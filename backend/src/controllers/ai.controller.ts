// AI Controller - Handles AI summary generation endpoints

import { Request, Response, NextFunction } from 'express';
import * as aiService from '../services/ai.service';
import { SummaryType } from '../types';

/**
 * Generate or get AI growth narrative
 * POST /api/ai/generate-narrative
 */
export async function generateNarrative(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { forceRefresh = false } = req.body;

        const summary = await aiService.getAiSummary(
            userId,
            'GROWTH_NARRATIVE',
            forceRefresh
        );

        res.json({
            success: true,
            message: summary.isCached ? 'Cached narrative retrieved' : 'Narrative generated successfully',
            data: summary,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Generate or get AI recruiter summary
 * POST /api/ai/generate-recruiter-summary
 */
export async function generateRecruiterSummary(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { forceRefresh = false } = req.body;

        const summary = await aiService.getAiSummary(
            userId,
            'RECRUITER_SUMMARY',
            forceRefresh
        );

        res.json({
            success: true,
            message: summary.isCached ? 'Cached summary retrieved' : 'Summary generated successfully',
            data: summary,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Generate or get AI skill analysis
 * POST /api/ai/skill-analysis
 */
export async function generateSkillAnalysis(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const { forceRefresh = false } = req.body;

        const summary = await aiService.getAiSummary(
            userId,
            'SKILL_ANALYSIS',
            forceRefresh
        );

        res.json({
            success: true,
            message: summary.isCached ? 'Cached analysis retrieved' : 'Analysis generated successfully',
            data: summary,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get all AI summaries for current user
 * GET /api/ai/summaries
 */
export async function getAllSummaries(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const summaryTypes: SummaryType[] = ['GROWTH_NARRATIVE', 'RECRUITER_SUMMARY', 'SKILL_ANALYSIS'];

        const summaries = await Promise.all(
            summaryTypes.map(async (type) => {
                try {
                    return await aiService.getAiSummary(userId, type, false);
                } catch {
                    return null;
                }
            })
        );

        res.json({
            success: true,
            message: 'Summaries retrieved successfully',
            data: {
                growthNarrative: summaries[0],
                recruiterSummary: summaries[1],
                skillAnalysis: summaries[2],
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Invalidate all AI summaries (trigger regeneration on next request)
 * POST /api/ai/invalidate
 */
export async function invalidateSummaries(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        await aiService.invalidateAiSummaries(userId);

        res.json({
            success: true,
            message: 'All AI summaries invalidated. They will be regenerated on next request.',
        });
    } catch (error) {
        next(error);
    }
}
