// Profile Analytics Service - Tracking profile views and engagement
// Provides analytics data for profile owners

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { createError } from '../middlewares/error.middleware';
import {
    ProfileViewDTO,
    ProjectClickDTO,
    ProfileAnalytics,
} from '../types';

/**
 * Track a profile view
 */
export async function trackProfileView(
    profileUserId: string,
    viewData: ProfileViewDTO,
    viewerFingerprint?: string
): Promise<void> {
    // Verify user exists
    const userExists = await prisma.user.findUnique({
        where: { id: profileUserId },
        select: { id: true },
    });

    if (!userExists) {
        throw createError('Profile not found', 404);
    }

    await prisma.profileView.create({
        data: {
            id: uuidv4(),
            profileUserId,
            viewerFingerprint,
            source: viewData.source || 'direct',
            viewedAt: new Date(),
            duration: viewData.duration,
            sectionsViewed: viewData.sectionsViewed || [],
        },
    });
}

/**
 * Track a project click
 */
export async function trackProjectClick(
    projectId: string,
    clickData: ProjectClickDTO
): Promise<void> {
    // Verify project exists
    const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
    });

    if (!project) {
        throw createError('Project not found', 404);
    }

    await prisma.projectClick.create({
        data: {
            id: uuidv4(),
            projectId,
            clickType: clickData.clickType,
            clickedAt: new Date(),
            referrer: clickData.referrer,
        },
    });
}

/**
 * Get profile analytics for a user
 */
export async function getProfileAnalytics(
    userId: string,
    period: 'week' | 'month' | 'year' = 'month'
): Promise<ProfileAnalytics> {
    // Calculate date range
    const now = new Date();
    const startDate = new Date();
    switch (period) {
        case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
        case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
        case 'year':
            startDate.setFullYear(now.getFullYear() - 1);
            break;
    }

    // Get all views in the period
    const views = await prisma.profileView.findMany({
        where: {
            profileUserId: userId,
            viewedAt: {
                gte: startDate,
                lte: now,
            },
        },
        orderBy: { viewedAt: 'asc' },
    });

    // Get project clicks with project info
    const projectClicks = await prisma.projectClick.findMany({
        where: {
            project: {
                userId,
            },
            clickedAt: {
                gte: startDate,
                lte: now,
            },
        },
        include: {
            project: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });

    // Calculate analytics
    const totalViews = views.length;
    const uniqueViews = new Set(views.map(v => v.viewerFingerprint).filter(Boolean)).size;

    // Views by date
    const viewsByDate = views.reduce((acc, view) => {
        const date = view.viewedAt.toISOString().split('T')[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const viewsByPeriod = Object.entries(viewsByDate)
        .map(([date, count]) => ({ date, count }))
        .sort((a, b) => a.date.localeCompare(b.date));

    // Top sources
    const sourceCounts = views.reduce((acc, view) => {
        const source = view.source || 'direct';
        acc[source] = (acc[source] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const topSources = Object.entries(sourceCounts)
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    // Project clicks aggregation
    const projectClickCounts = projectClicks.reduce((acc, click) => {
        const key = click.projectId;
        if (!acc[key]) {
            acc[key] = {
                projectId: click.project.id,
                projectTitle: click.project.title,
                clicks: 0,
            };
        }
        acc[key].clicks++;
        return acc;
    }, {} as Record<string, { projectId: string; projectTitle: string; clicks: number }>);

    const projectClickStats = Object.values(projectClickCounts)
        .sort((a, b) => b.clicks - a.clicks);

    // Peak viewing hours
    const hourCounts = views.reduce((acc, view) => {
        const hour = view.viewedAt.getHours();
        acc[hour] = (acc[hour] || 0) + 1;
        return acc;
    }, {} as Record<number, number>);

    const peakViewingHours = Object.entries(hourCounts)
        .map(([hour, count]) => ({ hour: parseInt(hour), count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

    // Average view duration
    const viewsWithDuration = views.filter(v => v.duration !== null);
    const averageViewDuration = viewsWithDuration.length > 0
        ? viewsWithDuration.reduce((sum, v) => sum + (v.duration || 0), 0) / viewsWithDuration.length
        : 0;

    // Top sections viewed
    const sectionCounts = views.flatMap(v => v.sectionsViewed).reduce((acc, section) => {
        acc[section] = (acc[section] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const topSectionsViewed = Object.entries(sectionCounts)
        .map(([section, count]) => ({ section, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return {
        totalViews,
        uniqueViews,
        viewsByPeriod,
        topSources,
        projectClicks: projectClickStats,
        peakViewingHours,
        averageViewDuration,
        topSectionsViewed,
    };
}

/**
 * Get quick stats for dashboard
 */
export async function getQuickStats(userId: string): Promise<{
    viewsToday: number;
    viewsThisWeek: number;
    viewsThisMonth: number;
    clicksThisWeek: number;
}> {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 7);
    const monthStart = new Date(now);
    monthStart.setMonth(now.getMonth() - 1);

    const [viewsToday, viewsThisWeek, viewsThisMonth, clicksThisWeek] = await Promise.all([
        prisma.profileView.count({
            where: {
                profileUserId: userId,
                viewedAt: { gte: todayStart },
            },
        }),
        prisma.profileView.count({
            where: {
                profileUserId: userId,
                viewedAt: { gte: weekStart },
            },
        }),
        prisma.profileView.count({
            where: {
                profileUserId: userId,
                viewedAt: { gte: monthStart },
            },
        }),
        prisma.projectClick.count({
            where: {
                project: { userId },
                clickedAt: { gte: weekStart },
            },
        }),
    ]);

    return {
        viewsToday,
        viewsThisWeek,
        viewsThisMonth,
        clicksThisWeek,
    };
}

/**
 * Delete all analytics data for a user (GDPR compliance)
 */
export async function deleteUserAnalytics(userId: string): Promise<void> {
    await Promise.all([
        prisma.profileView.deleteMany({
            where: { profileUserId: userId },
        }),
        prisma.projectClick.deleteMany({
            where: {
                project: { userId },
            },
        }),
    ]);
}
