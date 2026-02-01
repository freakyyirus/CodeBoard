// Daily Task Service - Activity Boards

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { CreateDailyTaskDTO } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Create a new daily task
 */
export async function createTask(userId: string, data: CreateDailyTaskDTO) {
    const task = await prisma.dailyTask.create({
        data: {
            id: uuidv4(),
            userId,
            date: data.date,
            boardType: data.boardType,
            title: data.title,
            description: data.description,
            linkedPlatform: data.linkedPlatform as any,
            linkedUrl: data.linkedUrl,
            points: data.points || 10,
        },
    });

    return task;
}

/**
 * Get tasks for a specific date
 */
export async function getTasksByDate(userId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.dailyTask.findMany({
        where: {
            userId,
            date: {
                gte: startOfDay,
                lte: endOfDay,
            },
        },
        orderBy: { createdAt: 'asc' },
    });
}

/**
 * Get tasks for a date range
 */
export async function getTasksByRange(userId: string, startDate: Date, endDate: Date) {
    return prisma.dailyTask.findMany({
        where: {
            userId,
            date: {
                gte: startDate,
                lte: endDate,
            },
        },
        orderBy: { date: 'asc' },
    });
}

/**
 * Get tasks by board type
 */
export async function getTasksByBoard(userId: string, boardType: 'DSA' | 'DEVELOPMENT', date?: Date) {
    const where: any = { userId, boardType };

    if (date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        where.date = { gte: startOfDay, lte: endOfDay };
    }

    return prisma.dailyTask.findMany({
        where,
        orderBy: { date: 'desc' },
        take: 50,
    });
}

/**
 * Update a task
 */
export async function updateTask(userId: string, taskId: string, data: Partial<CreateDailyTaskDTO>) {
    const existing = await prisma.dailyTask.findFirst({
        where: { id: taskId, userId },
    });

    if (!existing) {
        throw createError('Task not found', 404);
    }

    return prisma.dailyTask.update({
        where: { id: taskId },
        data: {
            ...data,
            updatedAt: new Date(),
        },
    });
}

/**
 * Mark task as completed
 */
export async function completeTask(userId: string, taskId: string) {
    const task = await prisma.dailyTask.findFirst({
        where: { id: taskId, userId },
    });

    if (!task) {
        throw createError('Task not found', 404);
    }

    const updatedTask = await prisma.dailyTask.update({
        where: { id: taskId },
        data: {
            isCompleted: true,
            completedAt: new Date(),
        },
    });

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'DAILY_TASK_COMPLETED',
            activityDate: new Date(),
            description: `Completed: ${task.title}`,
            points: task.points,
            metadata: { taskId, boardType: task.boardType },
        },
    });

    // Update streak based on board type
    if (task.boardType === 'DSA') {
        await updateStreak(userId, 'dsa');
    } else {
        await updateStreak(userId, 'dev');
    }

    return updatedTask;
}

/**
 * Uncomplete a task
 */
export async function uncompleteTask(userId: string, taskId: string) {
    const existing = await prisma.dailyTask.findFirst({
        where: { id: taskId, userId },
    });

    if (!existing) {
        throw createError('Task not found', 404);
    }

    return prisma.dailyTask.update({
        where: { id: taskId },
        data: {
            isCompleted: false,
            completedAt: null,
        },
    });
}

/**
 * Delete a task
 */
export async function deleteTask(userId: string, taskId: string) {
    const existing = await prisma.dailyTask.findFirst({
        where: { id: taskId, userId },
    });

    if (!existing) {
        throw createError('Task not found', 404);
    }

    await prisma.dailyTask.delete({
        where: { id: taskId },
    });
}

/**
 * Get daily board summary
 */
export async function getDailySummary(userId: string, date: Date) {
    const tasks = await getTasksByDate(userId, date);

    const dsaTasks = tasks.filter((t) => t.boardType === 'DSA');
    const devTasks = tasks.filter((t) => t.boardType === 'DEVELOPMENT');

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            currentDsaStreak: true,
            currentDevStreak: true,
            longestDsaStreak: true,
            longestDevStreak: true,
        },
    });

    return {
        date: date.toISOString().split('T')[0],
        dsa: {
            total: dsaTasks.length,
            completed: dsaTasks.filter((t) => t.isCompleted).length,
            tasks: dsaTasks,
            currentStreak: user?.currentDsaStreak || 0,
            longestStreak: user?.longestDsaStreak || 0,
        },
        dev: {
            total: devTasks.length,
            completed: devTasks.filter((t) => t.isCompleted).length,
            tasks: devTasks,
            currentStreak: user?.currentDevStreak || 0,
            longestStreak: user?.longestDevStreak || 0,
        },
        totalPoints: tasks
            .filter((t) => t.isCompleted)
            .reduce((sum, t) => sum + t.points, 0),
    };
}

/**
 * Get weekly overview
 */
export async function getWeeklyOverview(userId: string) {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const tasks = await getTasksByRange(userId, startOfWeek, endOfWeek);

    // Group by day
    const dailyData: Record<string, { total: number; completed: number; points: number }> = {};

    for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(startOfWeek.getDate() + i);
        const dateStr = day.toISOString().split('T')[0];
        dailyData[dateStr] = { total: 0, completed: 0, points: 0 };
    }

    tasks.forEach((task) => {
        const dateStr = task.date.toISOString().split('T')[0];
        if (dailyData[dateStr]) {
            dailyData[dateStr].total++;
            if (task.isCompleted) {
                dailyData[dateStr].completed++;
                dailyData[dateStr].points += task.points;
            }
        }
    });

    const weeklyStats = {
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.isCompleted).length,
        totalPoints: tasks.filter((t) => t.isCompleted).reduce((sum, t) => sum + t.points, 0),
        completionRate: tasks.length > 0
            ? Math.round((tasks.filter((t) => t.isCompleted).length / tasks.length) * 100)
            : 0,
        dailyBreakdown: Object.entries(dailyData).map(([date, data]) => ({
            date,
            ...data,
        })),
    };

    return weeklyStats;
}

/**
 * Update streak helper
 */
async function updateStreak(userId: string, type: 'dsa' | 'dev') {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            lastDsaActivityDate: true,
            lastDevActivityDate: true,
            currentDsaStreak: true,
            currentDevStreak: true,
            longestDsaStreak: true,
            longestDevStreak: true,
        },
    });

    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = type === 'dsa' ? user.lastDsaActivityDate : user.lastDevActivityDate;
    const currentStreak = type === 'dsa' ? user.currentDsaStreak : user.currentDevStreak;
    const longestStreak = type === 'dsa' ? user.longestDsaStreak : user.longestDevStreak;

    let newStreak = currentStreak;

    if (!lastActivity) {
        newStreak = 1;
    } else {
        const lastDate = new Date(lastActivity);
        lastDate.setHours(0, 0, 0, 0);
        const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return; // Already counted today
        } else if (diffDays === 1) {
            newStreak = currentStreak + 1;
        } else {
            newStreak = 1; // Streak broken
        }
    }

    const newLongest = Math.max(newStreak, longestStreak);

    const updateData: any = {};
    if (type === 'dsa') {
        updateData.currentDsaStreak = newStreak;
        updateData.longestDsaStreak = newLongest;
        updateData.lastDsaActivityDate = new Date();
    } else {
        updateData.currentDevStreak = newStreak;
        updateData.longestDevStreak = newLongest;
        updateData.lastDevActivityDate = new Date();
    }

    await prisma.user.update({
        where: { id: userId },
        data: updateData,
    });
}
