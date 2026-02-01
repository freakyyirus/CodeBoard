// DSA Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as dsaService from '../services/dsa.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';

/**
 * POST /api/dsa/problems
 */
export const createProblem = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const data = req.body;

    if (!data.title || !data.platform || !data.difficulty || !data.topics) {
        return sendError(res, 'Title, platform, difficulty, and topics are required', 400);
    }

    const problem = await dsaService.createProblem(userId, data);

    return sendCreated(res, problem, 'Problem logged successfully');
});

/**
 * GET /api/dsa/problems
 */
export const getProblems = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { page, pageSize, sortBy, sortOrder, platform, difficulty, topic, status } = req.query;

    const result = await dsaService.getProblems(userId, {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
        platform: platform as string,
        difficulty: difficulty as string,
        topic: topic as string,
        status: status as string,
    });

    return sendSuccess(res, result, 'Problems retrieved');
});

/**
 * GET /api/dsa/problems/:id
 */
export const getProblem = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const problem = await dsaService.getProblemById(userId, id);

    return sendSuccess(res, problem, 'Problem retrieved');
});

/**
 * PATCH /api/dsa/problems/:id
 */
export const updateProblem = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = req.body;

    const problem = await dsaService.updateProblem(userId, id, data);

    return sendSuccess(res, problem, 'Problem updated');
});

/**
 * DELETE /api/dsa/problems/:id
 */
export const deleteProblem = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await dsaService.deleteProblem(userId, id);

    return sendSuccess(res, null, 'Problem deleted');
});

/**
 * GET /api/dsa/analytics
 */
export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const analytics = await dsaService.getDsaAnalytics(userId);

    return sendSuccess(res, analytics, 'Analytics retrieved');
});

/**
 * GET /api/dsa/topic-strength
 */
export const getTopicStrength = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const strength = await dsaService.getTopicStrength(userId);

    return sendSuccess(res, strength, 'Topic strength retrieved');
});
