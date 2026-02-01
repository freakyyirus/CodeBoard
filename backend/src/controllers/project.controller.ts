// Project Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as projectService from '../services/project.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';

/**
 * POST /api/projects
 */
export const createProject = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const data = req.body;

    if (!data.title || !data.description || !data.techStack || !data.category) {
        return sendError(res, 'Title, description, tech stack, and category are required', 400);
    }

    const project = await projectService.createProject(userId, data);

    return sendCreated(res, project, 'Project created successfully');
});

/**
 * GET /api/projects
 */
export const getProjects = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { page, pageSize, sortBy, sortOrder, category, status, featured } = req.query;

    const result = await projectService.getProjects(userId, {
        page: page ? parseInt(page as string) : undefined,
        pageSize: pageSize ? parseInt(pageSize as string) : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
        category: category as string,
        status: status as string,
        featured: featured === 'true' ? true : featured === 'false' ? false : undefined,
    });

    return sendSuccess(res, result, 'Projects retrieved');
});

/**
 * GET /api/projects/featured
 */
export const getFeaturedProjects = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const limit = parseInt(req.query.limit as string) || 6;

    const projects = await projectService.getFeaturedProjects(userId, limit);

    return sendSuccess(res, projects, 'Featured projects retrieved');
});

/**
 * GET /api/projects/analytics
 */
export const getAnalytics = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const analytics = await projectService.getProjectAnalytics(userId);

    return sendSuccess(res, analytics, 'Project analytics retrieved');
});

/**
 * GET /api/projects/:id
 */
export const getProject = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const project = await projectService.getProjectById(userId, id);

    return sendSuccess(res, project, 'Project retrieved');
});

/**
 * PATCH /api/projects/:id
 */
export const updateProject = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = req.body;

    const project = await projectService.updateProject(userId, id, data);

    return sendSuccess(res, project, 'Project updated');
});

/**
 * DELETE /api/projects/:id
 */
export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await projectService.deleteProject(userId, id);

    return sendSuccess(res, null, 'Project deleted');
});

/**
 * POST /api/projects/:id/toggle-featured
 */
export const toggleFeatured = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const project = await projectService.toggleFeatured(userId, id);

    return sendSuccess(res, project, 'Featured status toggled');
});

/**
 * POST /api/projects/reorder
 */
export const reorderProjects = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { projectIds } = req.body;

    if (!Array.isArray(projectIds)) {
        return sendError(res, 'projectIds must be an array', 400);
    }

    await projectService.reorderProjects(userId, projectIds);

    return sendSuccess(res, null, 'Projects reordered');
});
