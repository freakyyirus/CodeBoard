// User Service - Profile Management

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { UpdateProfileDTO, SafeUser, PaginationParams, PaginatedResponse } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Remove sensitive fields from user object
 */
function sanitizeUser(user: { passwordHash: string;[key: string]: unknown }): SafeUser {
    const { passwordHash: _, ...safeUser } = user;
    return safeUser as SafeUser;
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            platformLinks: true,
            githubStats: true,
        },
    });

    if (!user) {
        throw createError('User not found', 404);
    }

    return sanitizeUser(user);
}

/**
 * Get user by username (public profile)
 */
export async function getUserByUsername(username: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
        where: { username: username.toLowerCase() },
        include: {
            platformLinks: true,
            githubStats: true,
            projects: {
                where: { isFeatured: true },
                orderBy: { displayOrder: 'asc' },
                take: 6,
            },
            socialContents: {
                where: { isFeatured: true },
                orderBy: { publishedAt: 'desc' },
                take: 5,
            },
        },
    });

    if (!user || !user.isActive) {
        throw createError('User not found', 404);
    }

    return sanitizeUser(user);
}

/**
 * Update user profile
 */
export async function updateProfile(userId: string, data: UpdateProfileDTO): Promise<SafeUser> {
    const user = await prisma.user.update({
        where: { id: userId },
        data: {
            ...data,
            updatedAt: new Date(),
        },
        include: {
            platformLinks: true,
            githubStats: true,
        },
    });

    // Log profile update
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'PROFILE_UPDATED',
            activityDate: new Date(),
            description: 'Profile updated',
        },
    });

    return sanitizeUser(user);
}

/**
 * Add or update platform link
 */
export async function upsertPlatformLink(
    userId: string,
    platform: string,
    profileUrl: string,
    username?: string
): Promise<void> {
    await prisma.platformLink.upsert({
        where: {
            userId_platform: {
                userId,
                platform: platform as any,
            },
        },
        update: {
            profileUrl,
            username,
            updatedAt: new Date(),
        },
        create: {
            id: uuidv4(),
            userId,
            platform: platform as any,
            profileUrl,
            username,
        },
    });
}

/**
 * Remove platform link
 */
export async function removePlatformLink(userId: string, platform: string): Promise<void> {
    await prisma.platformLink.deleteMany({
        where: {
            userId,
            platform: platform as any,
        },
    });
}

/**
 * Get user dashboard stats
 */
export async function getDashboardStats(userId: string) {
    const [user, dsaStats, projectCount, contentCount, recentActivity] = await Promise.all([
        prisma.user.findUnique({
            where: { id: userId },
            select: {
                skillStrengthScore: true,
                developerReadinessScore: true,
                personalBrandScore: true,
                dailyEngagementScore: true,
                overallProfileScore: true,
                currentDsaStreak: true,
                longestDsaStreak: true,
                currentDevStreak: true,
                longestDevStreak: true,
            },
        }),
        prisma.dsaProblem.groupBy({
            by: ['difficulty'],
            where: { userId },
            _count: true,
        }),
        prisma.project.count({ where: { userId } }),
        prisma.socialContent.count({ where: { userId } }),
        prisma.activityLog.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 10,
        }),
    ]);

    if (!user) {
        throw createError('User not found', 404);
    }

    // Transform DSA stats
    const dsaByDifficulty = {
        easy: 0,
        medium: 0,
        hard: 0,
    };
    dsaStats.forEach((stat) => {
        const key = stat.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';
        dsaByDifficulty[key] = stat._count;
    });

    return {
        scores: {
            skillStrengthScore: user.skillStrengthScore,
            developerReadinessScore: user.developerReadinessScore,
            personalBrandScore: user.personalBrandScore,
            dailyEngagementScore: user.dailyEngagementScore,
            overallProfileScore: user.overallProfileScore,
        },
        streaks: {
            currentDsaStreak: user.currentDsaStreak,
            longestDsaStreak: user.longestDsaStreak,
            currentDevStreak: user.currentDevStreak,
            longestDevStreak: user.longestDevStreak,
        },
        stats: {
            totalProblems: dsaByDifficulty.easy + dsaByDifficulty.medium + dsaByDifficulty.hard,
            problemsByDifficulty: dsaByDifficulty,
            projectCount,
            contentCount,
        },
        recentActivity,
    };
}

/**
 * Get score history for charts
 */
export async function getScoreHistory(
    userId: string,
    days: number = 30
): Promise<Array<{ date: Date; scores: object }>> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const history = await prisma.scoreHistory.findMany({
        where: {
            userId,
            recordedAt: { gte: startDate },
        },
        orderBy: { recordedAt: 'asc' },
    });

    return history.map((h) => ({
        date: h.recordedAt,
        scores: {
            skillStrength: h.skillStrengthScore,
            developerReadiness: h.developerReadinessScore,
            personalBrand: h.personalBrandScore,
            dailyEngagement: h.dailyEngagementScore,
            overall: h.overallProfileScore,
        },
    }));
}

/**
 * Check username availability
 */
export async function isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
    const existing = await prisma.user.findFirst({
        where: {
            username: username.toLowerCase(),
            NOT: excludeUserId ? { id: excludeUserId } : undefined,
        },
    });
    return !existing;
}

/**
 * Update username
 */
export async function updateUsername(userId: string, newUsername: string): Promise<void> {
    // Check availability
    const isAvailable = await isUsernameAvailable(newUsername, userId);
    if (!isAvailable) {
        throw createError('Username already taken', 409);
    }

    await prisma.user.update({
        where: { id: userId },
        data: { username: newUsername.toLowerCase() },
    });
}
