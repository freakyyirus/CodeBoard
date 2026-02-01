// Content Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as contentService from '../services/content.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';

/**
 * POST /api/content
 */
export const createContent = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const data = req.body;

    if (!data.platform || !data.title || !data.contentUrl || !data.category || !data.publishedAt) {
        return sendError(res, 'Platform, title, content URL, category, and publishedAt are required', 400);
    }

    const content = await contentService.createContent(userId, data);

    return sendCreated(res, content, 'Content added successfully');
});

/**
 * GET /api/content
 */
export const getContents = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { page, pageSize, sortBy, sortOrder, platform, category, featured } = req.query;

    const result = await contentService.getContents(userId, {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
        platform: platform as string,
        category: category as string,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
    });

    return sendSuccess(res, result, 'Content retrieved');
});

/**
 * GET /api/content/analytics
 */
export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const analytics = await contentService.getContentAnalytics(userId);

    return sendSuccess(res, analytics, 'Content analytics retrieved');
});

/**
 * GET /api/content/:id
 */
export const getContent = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const content = await contentService.getContentById(userId, id);

    return sendSuccess(res, content, 'Content retrieved');
});

/**
 * PATCH /api/content/:id
 */
export const updateContent = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = req.body;

    const content = await contentService.updateContent(userId, id, data);

    return sendSuccess(res, content, 'Content updated');
});

/**
 * DELETE /api/content/:id
 */
export const deleteContent = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await contentService.deleteContent(userId, id);

    return sendSuccess(res, null, 'Content deleted');
});

/**
 * POST /api/content/:id/toggle-featured
 */
export const toggleFeatured = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const content = await contentService.toggleFeatured(userId, id);

    return sendSuccess(res, content, 'Featured status toggled');
});
