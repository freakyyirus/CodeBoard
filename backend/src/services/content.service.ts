// Content Service - Social/Content Section

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { CreateContentDTO, PaginationParams } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Create a new content entry
 */
export async function createContent(userId: string, data: CreateContentDTO) {
    const content = await prisma.socialContent.create({
        data: {
            id: uuidv4(),
            userId,
            platform: data.platform,
            title: data.title,
            contentUrl: data.contentUrl,
            description: data.description,
            category: data.category,
            tags: data.tags,
            likes: data.likes || 0,
            comments: data.comments || 0,
            shares: data.shares || 0,
            views: data.views || 0,
            publishedAt: data.publishedAt,
            isFeatured: data.isFeatured || false,
        },
    });

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'CONTENT_PUBLISHED',
            activityDate: new Date(),
            description: `Published: ${data.title} on ${data.platform}`,
            points: 25,
            metadata: { contentId: content.id, platform: data.platform },
        },
    });

    return content;
}

/**
 * Get all content for a user
 */
export async function getContents(
    userId: string,
    params: PaginationParams & {
        platform?: string;
        category?: string;
        featured?: boolean;
    }
) {
    const { page = 1, pageSize = 20, sortBy = 'publishedAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * pageSize;

    const where: any = { userId };

    if (params.platform) {
        where.platform = params.platform;
    }
    if (params.category) {
        where.category = params.category;
    }
    if (params.featured !== undefined) {
        where.isFeatured = params.featured;
    }

    const [contents, total] = await Promise.all([
        prisma.socialContent.findMany({
            where,
            skip,
            take: pageSize,
            orderBy: { [sortBy]: sortOrder },
        }),
        prisma.socialContent.count({ where }),
    ]);

    return {
        items: contents,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}

/**
 * Get a single content
 */
export async function getContentById(userId: string, contentId: string) {
    const content = await prisma.socialContent.findFirst({
        where: { id: contentId, userId },
    });

    if (!content) {
        throw createError('Content not found', 404);
    }

    return content;
}

/**
 * Update content
 */
export async function updateContent(
    userId: string,
    contentId: string,
    data: Partial<CreateContentDTO>
) {
    const existing = await prisma.socialContent.findFirst({
        where: { id: contentId, userId },
    });

    if (!existing) {
        throw createError('Content not found', 404);
    }

    return prisma.socialContent.update({
        where: { id: contentId },
        data: {
            ...data,
            updatedAt: new Date(),
        },
    });
}

/**
 * Delete content
 */
export async function deleteContent(userId: string, contentId: string) {
    const existing = await prisma.socialContent.findFirst({
        where: { id: contentId, userId },
    });

    if (!existing) {
        throw createError('Content not found', 404);
    }

    await prisma.socialContent.delete({
        where: { id: contentId },
    });
}

/**
 * Toggle featured status
 */
export async function toggleFeatured(userId: string, contentId: string) {
    const content = await prisma.socialContent.findFirst({
        where: { id: contentId, userId },
    });

    if (!content) {
        throw createError('Content not found', 404);
    }

    return prisma.socialContent.update({
        where: { id: contentId },
        data: { isFeatured: !content.isFeatured },
    });
}

/**
 * Get content analytics
 */
export async function getContentAnalytics(userId: string) {
    const contents = await prisma.socialContent.findMany({
        where: { userId },
    });

    const contentCount = contents.length;

    // By platform
    const byPlatform: Record<string, number> = {};
    contents.forEach((c) => {
        byPlatform[c.platform] = (byPlatform[c.platform] || 0) + 1;
    });

    // By category
    const byCategory: Record<string, number> = {};
    contents.forEach((c) => {
        byCategory[c.category] = (byCategory[c.category] || 0) + 1;
    });

    // Engagement totals
    const totalEngagement = {
        likes: contents.reduce((sum, c) => sum + c.likes, 0),
        comments: contents.reduce((sum, c) => sum + c.comments, 0),
        shares: contents.reduce((sum, c) => sum + c.shares, 0),
        views: contents.reduce((sum, c) => sum + c.views, 0),
    };

    // Monthly trend
    const monthlyData: Record<string, number> = {};
    contents.forEach((c) => {
        const month = c.publishedAt.toISOString().slice(0, 7);
        monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    // Top performing content
    const topContent = [...contents]
        .sort((a, b) => (b.likes + b.comments * 3 + b.shares * 5) - (a.likes + a.comments * 3 + a.shares * 5))
        .slice(0, 5);

    // Calculate personal brand metrics
    const platformDiversity = Object.keys(byPlatform).length;
    const avgEngagement = contentCount > 0
        ? (totalEngagement.likes + totalEngagement.comments * 3 + totalEngagement.shares * 5) / contentCount
        : 0;

    return {
        totalContent: contentCount,
        byPlatform,
        byCategory,
        totalEngagement,
        monthlyTrend: Object.entries(monthlyData)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([month, count]) => ({ month, count })),
        topContent,
        metrics: {
            platformDiversity,
            avgEngagementPerContent: Math.round(avgEngagement),
            knowledgeSharingIndex: Math.min(100, contentCount * 2 + avgEngagement),
        },
    };
}
