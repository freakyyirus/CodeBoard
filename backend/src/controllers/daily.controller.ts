// Daily Task Controller

import { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/error.middleware';
import * as dailyService from '../services/daily.service';
import { sendSuccess, sendCreated, sendError } from '../utils/response';

/**
 * POST /api/daily/tasks
 */
export const createTask = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const data = req.body;

    if (!data.title || !data.boardType) {
        return sendError(res, 'Title and board type are required', 400);
    }

    // Default to today if no date provided
    data.date = data.date ? new Date(data.date) : new Date();

    const task = await dailyService.createTask(userId, data);

    return sendCreated(res, task, 'Task created successfully');
});

/**
 * GET /api/daily/tasks
 * Query params: date, boardType
 */
export const getTasks = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { date, boardType } = req.query;

    let tasks;
    if (boardType) {
        tasks = await dailyService.getTasksByBoard(
            userId,
            boardType as 'DSA' | 'DEVELOPMENT',
            date ? new Date(date as string) : undefined
        );
    } else if (date) {
        tasks = await dailyService.getTasksByDate(userId, new Date(date as string));
    } else {
        tasks = await dailyService.getTasksByDate(userId, new Date());
    }

    return sendSuccess(res, tasks, 'Tasks retrieved');
});

/**
 * GET /api/daily/summary
 * Query params: date (defaults to today)
 */
export const getDailySummary = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const date = req.query.date ? new Date(req.query.date as string) : new Date();

    const summary = await dailyService.getDailySummary(userId, date);

    return sendSuccess(res, summary, 'Daily summary retrieved');
});

/**
 * GET /api/daily/weekly
 */
export const getWeeklyOverview = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;

    const overview = await dailyService.getWeeklyOverview(userId);

    return sendSuccess(res, overview, 'Weekly overview retrieved');
});

/**
 * PATCH /api/daily/tasks/:id
 */
export const updateTask = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;
    const data = req.body;

    const task = await dailyService.updateTask(userId, id, data);

    return sendSuccess(res, task, 'Task updated');
});

/**
 * POST /api/daily/tasks/:id/complete
 */
export const completeTask = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const task = await dailyService.completeTask(userId, id);

    return sendSuccess(res, task, 'Task completed! 🎉');
});

/**
 * POST /api/daily/tasks/:id/uncomplete
 */
export const uncompleteTask = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    const task = await dailyService.uncompleteTask(userId, id);

    return sendSuccess(res, task, 'Task marked as incomplete');
});

/**
 * DELETE /api/daily/tasks/:id
 */
export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { id } = req.params;

    await dailyService.deleteTask(userId, id);

    return sendSuccess(res, null, 'Task deleted');
});
