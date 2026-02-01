// Project Service - Development Section

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { CreateProjectDTO, PaginationParams } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Create a new project
 */
export async function createProject(userId: string, data: CreateProjectDTO) {
    // Calculate complexity score
    const complexityScore = calculateComplexityScore(data);

    const project = await prisma.project.create({
        data: {
            id: uuidv4(),
            userId,
            title: data.title,
            description: data.description,
            longDescription: data.longDescription,
            techStack: data.techStack,
            category: data.category,
            complexity: data.complexity || 'INTERMEDIATE',
            githubUrl: data.githubUrl,
            liveUrl: data.liveUrl,
            demoVideoUrl: data.demoVideoUrl,
            status: data.status || 'IN_PROGRESS',
            startDate: data.startDate,
            endDate: data.endDate,
            hasReadme: data.hasReadme || false,
            hasTests: data.hasTests || false,
            hasCI: data.hasCI || false,
            isDeployed: data.isDeployed || false,
            isFeatured: data.isFeatured || false,
            complexityScore,
        },
    });

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'PROJECT_CREATED',
            activityDate: new Date(),
            description: `Created project: ${data.title}`,
            points: 50,
            metadata: { projectId: project.id },
        },
    });

    // Update dev streak if project is marked as active work
    if (data.status === 'IN_PROGRESS' || data.status === 'COMPLETED') {
        await updateDevStreak(userId);
    }

    return project;
}

/**
 * Get all projects for a user
 */
export async function getProjects(
    userId: string,
    params: PaginationParams & {
        category?: string;
        status?: string;
        featured?: boolean;
    }
) {
    const { page = 1, pageSize = 20, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * pageSize;

    const where: any = { userId };

    if (params.category) {
        where.category = params.category;
    }
    if (params.status) {
        where.status = params.status;
    }
    if (params.featured !== undefined) {
        where.isFeatured = params.featured;
    }

    const [projects, total] = await Promise.all([
        prisma.project.findMany({
            where,
            skip,
            take: pageSize,
            orderBy: { [sortBy]: sortOrder },
        }),
        prisma.project.count({ where }),
    ]);

    return {
        items: projects,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
    };
}

/**
 * Get featured projects (for public profile)
 */
export async function getFeaturedProjects(userId: string, limit: number = 6) {
    return prisma.project.findMany({
        where: { userId, isFeatured: true },
        orderBy: { displayOrder: 'asc' },
        take: limit,
    });
}

/**
 * Get a single project
 */
export async function getProjectById(userId: string, projectId: string) {
    const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
    });

    if (!project) {
        throw createError('Project not found', 404);
    }

    return project;
}

/**
 * Update a project
 */
export async function updateProject(
    userId: string,
    projectId: string,
    data: Partial<CreateProjectDTO>
) {
    const existing = await prisma.project.findFirst({
        where: { id: projectId, userId },
    });

    if (!existing) {
        throw createError('Project not found', 404);
    }

    // Recalculate complexity score if relevant fields changed
    let complexityScore = existing.complexityScore;
    if (data.techStack || data.complexity || data.hasTests || data.hasCI || data.isDeployed) {
        complexityScore = calculateComplexityScore({
            ...existing,
            ...data,
        } as CreateProjectDTO);
    }

    const project = await prisma.project.update({
        where: { id: projectId },
        data: {
            ...data,
            complexityScore,
            updatedAt: new Date(),
        },
    });

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId,
            activityType: 'PROJECT_UPDATED',
            activityDate: new Date(),
            description: `Updated project: ${project.title}`,
            points: 5,
        },
    });

    return project;
}

/**
 * Delete a project
 */
export async function deleteProject(userId: string, projectId: string) {
    const existing = await prisma.project.findFirst({
        where: { id: projectId, userId },
    });

    if (!existing) {
        throw createError('Project not found', 404);
    }

    await prisma.project.delete({
        where: { id: projectId },
    });
}

/**
 * Toggle featured status
 */
export async function toggleFeatured(userId: string, projectId: string) {
    const project = await prisma.project.findFirst({
        where: { id: projectId, userId },
    });

    if (!project) {
        throw createError('Project not found', 404);
    }

    return prisma.project.update({
        where: { id: projectId },
        data: { isFeatured: !project.isFeatured },
    });
}

/**
 * Reorder featured projects
 */
export async function reorderProjects(userId: string, projectIds: string[]) {
    const updates = projectIds.map((id, index) =>
        prisma.project.updateMany({
            where: { id, userId },
            data: { displayOrder: index },
        })
    );

    await Promise.all(updates);
}

/**
 * Get project analytics
 */
export async function getProjectAnalytics(userId: string) {
    const [
        totalProjects,
        byCategory,
        byStatus,
        byComplexity,
        techStackStats,
    ] = await Promise.all([
        prisma.project.count({ where: { userId } }),

        prisma.project.groupBy({
            by: ['category'],
            where: { userId },
            _count: true,
        }),

        prisma.project.groupBy({
            by: ['status'],
            where: { userId },
            _count: true,
        }),

        prisma.project.groupBy({
            by: ['complexity'],
            where: { userId },
            _count: true,
        }),

        prisma.project.findMany({
            where: { userId },
            select: { techStack: true },
        }),
    ]);

    // Aggregate tech stack
    const techStackMap: Record<string, number> = {};
    techStackStats.forEach((p) => {
        p.techStack.forEach((tech) => {
            techStackMap[tech] = (techStackMap[tech] || 0) + 1;
        });
    });

    // Calculate development maturity score
    const maturityFactors = await prisma.project.findMany({
        where: { userId },
        select: { hasReadme: true, hasTests: true, hasCI: true, isDeployed: true, complexityScore: true },
    });

    let maturityScore = 0;
    if (maturityFactors.length > 0) {
        const readmeCount = maturityFactors.filter((p) => p.hasReadme).length;
        const testCount = maturityFactors.filter((p) => p.hasTests).length;
        const ciCount = maturityFactors.filter((p) => p.hasCI).length;
        const deployedCount = maturityFactors.filter((p) => p.isDeployed).length;
        const avgComplexity = maturityFactors.reduce((sum, p) => sum + p.complexityScore, 0) / maturityFactors.length;

        maturityScore = Math.min(100, (
            (readmeCount / maturityFactors.length) * 15 +
            (testCount / maturityFactors.length) * 25 +
            (ciCount / maturityFactors.length) * 20 +
            (deployedCount / maturityFactors.length) * 20 +
            avgComplexity * 0.2
        ));
    }

    return {
        totalProjects,
        byCategory: Object.fromEntries(byCategory.map((c) => [c.category, c._count])),
        byStatus: Object.fromEntries(byStatus.map((s) => [s.status, s._count])),
        byComplexity: Object.fromEntries(byComplexity.map((c) => [c.complexity, c._count])),
        techStackDiversity: Object.keys(techStackMap).length,
        topTechStack: Object.entries(techStackMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([tech, count]) => ({ tech, count })),
        developmentMaturityScore: Math.round(maturityScore),
    };
}

/**
 * Calculate project complexity score
 */
function calculateComplexityScore(data: Partial<CreateProjectDTO>): number {
    let score = 0;

    // Base complexity
    const complexityBase = {
        BEGINNER: 10,
        INTERMEDIATE: 25,
        ADVANCED: 50,
        EXPERT: 75,
    };
    score += complexityBase[data.complexity || 'INTERMEDIATE'];

    // Tech stack diversity
    score += Math.min(25, (data.techStack?.length || 0) * 5);

    // Best practices
    if (data.hasReadme) score += 5;
    if (data.hasTests) score += 10;
    if (data.hasCI) score += 10;
    if (data.isDeployed) score += 10;

    return Math.min(100, score);
}

/**
 * Update development streak
 */
async function updateDevStreak(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { lastDevActivityDate: true, currentDevStreak: true, longestDevStreak: true },
    });

    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = user.lastDevActivityDate;
    let newStreak = user.currentDevStreak;

    if (!lastActivity) {
        newStreak = 1;
    } else {
        const lastDate = new Date(lastActivity);
        lastDate.setHours(0, 0, 0, 0);

        const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return;
        } else if (diffDays === 1) {
            newStreak = user.currentDevStreak + 1;
        } else {
            newStreak = 1;
        }
    }

    const longestStreak = Math.max(newStreak, user.longestDevStreak);

    await prisma.user.update({
        where: { id: userId },
        data: {
            currentDevStreak: newStreak,
            longestDevStreak: longestStreak,
            lastDevActivityDate: new Date(),
        },
    });
}
