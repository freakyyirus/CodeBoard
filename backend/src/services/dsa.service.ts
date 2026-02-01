// DSA Skills Service - Problem Tracking & Analytics

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { CreateDsaProblemDTO, DsaAnalytics, PaginationParams } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Create a new DSA problem entry
 */
export async function createProblem(userId: string, data: CreateDsaProblemDTO) {
    const problem = await prisma.dsaProblem.create({
        data: {
            id: uuidv4(),
            userId,
            title: data.title,
            platform: data.platform,
            problemUrl: data.problemUrl,
            difficulty: data.difficulty,
            topics: data.topics,
            status: data.status || 'SOLVED',
            timeTaken: data.timeTaken,
            attempts: data.attempts || 1,
            notes: data.notes,
            solvedAt: data.solvedAt || new Date(),
        },
    });

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'DSA_PROBLEM_SOLVED',
            activityDate: new Date(),
            description: `Solved: ${data.title} (${data.difficulty})`,
            points: data.difficulty === 'EASY' ? 10 : data.difficulty === 'MEDIUM' ? 20 : 30,
            metadata: { problemId: problem.id, platform: data.platform },
        },
    });

    // Update streak
    await updateDsaStreak(userId);

    return problem;
}

/**
 * Get all problems for a user with pagination and filters
 */
export async function getProblems(
    userId: string,
    params: PaginationParams & {
        platform?: string;
        difficulty?: string;
        topic?: string;
        status?: string;
    }
) {
    const { page = 1, pageSize = 20, sortBy = 'solvedAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * pageSize;

    const where: any = { userId };

    if (params.platform) {
        where.platform = params.platform;
    }
    if (params.difficulty) {
        where.difficulty = params.difficulty;
    }
    if (params.status) {
        where.status = params.status;
    }
    if (params.topic) {
        where.topics = { has: params.topic };
    }

    const [problems, total] = await Promise.all([
        prisma.dsaProblem.findMany({
            where,
            skip,
            take: pageSize,
            orderBy: { [sortBy]: sortOrder },
        }),
        prisma.dsaProblem.count({ where }),
    ]);

    return {
        items: problems,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}

/**
 * Get a single problem
 */
export async function getProblemById(userId: string, problemId: string) {
    const problem = await prisma.dsaProblem.findFirst({
        where: { id: problemId, userId },
    });

    if (!problem) {
        throw createError('Problem not found', 404);
    }

    return problem;
}

/**
 * Update a problem
 */
export async function updateProblem(userId: string, problemId: string, data: Partial<CreateDsaProblemDTO>) {
    const existing = await prisma.dsaProblem.findFirst({
        where: { id: problemId, userId },
    });

    if (!existing) {
        throw createError('Problem not found', 404);
    }

    return prisma.dsaProblem.update({
        where: { id: problemId },
        data: {
            ...data,
            updatedAt: new Date(),
        },
    });
}

/**
 * Delete a problem
 */
export async function deleteProblem(userId: string, problemId: string) {
    const existing = await prisma.dsaProblem.findFirst({
        where: { id: problemId, userId },
    });

    if (!existing) {
        throw createError('Problem not found', 404);
    }

    await prisma.dsaProblem.delete({
        where: { id: problemId },
    });
}

/**
 * Get DSA analytics for a user
 */
export async function getDsaAnalytics(userId: string): Promise<DsaAnalytics> {
    const [
        totalProblems,
        byDifficulty,
        byPlatform,
        byTopic,
        weeklyData,
        user,
    ] = await Promise.all([
        // Total count
        prisma.dsaProblem.count({ where: { userId } }),

        // By difficulty
        prisma.dsaProblem.groupBy({
            by: ['difficulty'],
            where: { userId },
            _count: true,
        }),

        // By platform
        prisma.dsaProblem.groupBy({
            by: ['platform'],
            where: { userId },
            _count: true,
        }),

        // Get all topics for aggregation
        prisma.dsaProblem.findMany({
            where: { userId },
            select: { topics: true },
        }),

        // Weekly trend (last 12 weeks)
        getWeeklyTrend(userId),

        // User streaks
        prisma.user.findUnique({
            where: { id: userId },
            select: { currentDsaStreak: true, longestDsaStreak: true },
        }),
    ]);

    // Transform difficulty counts
    const difficultyMap = { easy: 0, medium: 0, hard: 0 };
    byDifficulty.forEach((d) => {
        difficultyMap[d.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard'] = d._count;
    });

    // Transform platform counts
    const platformMap: Record<string, number> = {};
    byPlatform.forEach((p) => {
        platformMap[p.platform] = p._count;
    });

    // Aggregate topics
    const topicMap: Record<string, number> = {};
    byTopic.forEach((problem) => {
        problem.topics.forEach((topic) => {
            topicMap[topic] = (topicMap[topic] || 0) + 1;
        });
    });

    return {
        totalProblems,
        byDifficulty: difficultyMap,
        byPlatform: platformMap,
        byTopic: topicMap,
        weeklyTrend: weeklyData,
        currentStreak: user?.currentDsaStreak || 0,
        longestStreak: user?.longestDsaStreak || 0,
    };
}

/**
 * Get weekly trend data
 */
async function getWeeklyTrend(userId: string) {
    const weeks = 12;
    const now = new Date();
    const result: { date: string; count: number }[] = [];

    for (let i = weeks - 1; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - (i * 7 + now.getDay()));
        weekStart.setHours(0, 0, 0, 0);

        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        const count = await prisma.dsaProblem.count({
            where: {
                userId,
                solvedAt: {
                    gte: weekStart,
                    lte: weekEnd,
                },
            },
        });

        result.push({
            date: weekStart.toISOString().split('T')[0],
            count,
        });
    }

    return result;
}

/**
 * Update DSA streak
 */
async function updateDsaStreak(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { lastDsaActivityDate: true, currentDsaStreak: true, longestDsaStreak: true },
    });

    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = user.lastDsaActivityDate;
    let newStreak = user.currentDsaStreak;

    if (!lastActivity) {
        // First activity
        newStreak = 1;
    } else {
        const lastDate = new Date(lastActivity);
        lastDate.setHours(0, 0, 0, 0);

        const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            // Same day, no change
            return;
        } else if (diffDays === 1) {
            // Consecutive day
            newStreak = user.currentDsaStreak + 1;
        } else {
            // Streak broken
            newStreak = 1;
        }
    }

    const longestStreak = Math.max(newStreak, user.longestDsaStreak);

    await prisma.user.update({
        where: { id: userId },
        data: {
            currentDsaStreak: newStreak,
            longestDsaStreak: longestStreak,
            lastDsaActivityDate: new Date(),
        },
    });

    // Check for streak achievements
    if (newStreak > 0 && newStreak % 7 === 0) {
        await prisma.activityLog.create({
            data: {
                id: uuidv4(),
                userId,
                activityType: 'STREAK_ACHIEVED',
                activityDate: new Date(),
                description: `Achieved ${newStreak} day DSA streak!`,
                points: newStreak,
            },
        });
    }
}

/**
 * Get topic-wise strength (for heatmap)
 */
export async function getTopicStrength(userId: string) {
    const problems = await prisma.dsaProblem.findMany({
        where: { userId },
        select: { topics: true, difficulty: true },
    });

    const topicStats: Record<string, { easy: number; medium: number; hard: number; total: number }> = {};

    problems.forEach((problem) => {
        problem.topics.forEach((topic) => {
            if (!topicStats[topic]) {
                topicStats[topic] = { easy: 0, medium: 0, hard: 0, total: 0 };
            }
            topicStats[topic][problem.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard']++;
            topicStats[topic].total++;
        });
    });

    // Calculate strength score (weighted by difficulty)
    const result = Object.entries(topicStats).map(([topic, stats]) => ({
        topic,
        ...stats,
        strengthScore: Math.min(100, (stats.easy * 5 + stats.medium * 10 + stats.hard * 20)),
    }));

    return result.sort((a, b) => b.strengthScore - a.strengthScore);
}
