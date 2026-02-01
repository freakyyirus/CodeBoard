// AI Service - AI-Powered Summary Generation
// Uses OpenRouter API for generating growth narratives and recruiter summaries

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import config from '../config';
import { NotFoundError, ValidationError } from '../utils/errors';
import {
    SummaryType,
    AiSummaryResponse,
    GrowthNarrativeData,
} from '../types';

// Prompt versions for tracking
const PROMPT_VERSIONS = {
    GROWTH_NARRATIVE: 'v1.0.0',
    RECRUITER_SUMMARY: 'v1.0.0',
    SKILL_ANALYSIS: 'v1.0.0',
};

/**
 * Get or generate AI summary for a user
 */
export async function getAiSummary(
    userId: string,
    summaryType: SummaryType,
    forceRefresh: boolean = false
): Promise<AiSummaryResponse> {
    // Check for cached summary if not forcing refresh
    if (!forceRefresh) {
        const cached = await prisma.aiSummary.findUnique({
            where: {
                userId_summaryType: {
                    userId,
                    summaryType,
                },
            },
        });

        if (cached && new Date(cached.expiresAt) > new Date()) {
            return {
                id: cached.id,
                summaryType: cached.summaryType as SummaryType,
                content: cached.content,
                promptVersion: cached.promptVersion,
                modelUsed: cached.modelUsed,
                confidence: cached.confidence ?? undefined,
                dataPointsUsed: cached.dataPointsUsed as string[] | undefined,
                generatedAt: cached.generatedAt,
                expiresAt: cached.expiresAt,
                isCached: true,
            };
        }
    }

    // Generate new summary
    const summary = await generateSummary(userId, summaryType);
    return { ...summary, isCached: false };
}

/**
 * Generate a new AI summary
 */
async function generateSummary(
    userId: string,
    summaryType: SummaryType
): Promise<Omit<AiSummaryResponse, 'isCached'>> {
    // Gather data for the summary
    const data = await gatherUserData(userId);

    // Generate prompt based on summary type
    const prompt = buildPrompt(summaryType, data);

    // Call AI service
    const content = await callAiService(prompt);

    // Calculate expiry (24 hours by default)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + config.ai.cacheTtlHours);

    // Save to database
    const saved = await prisma.aiSummary.upsert({
        where: {
            userId_summaryType: {
                userId,
                summaryType,
            },
        },
        create: {
            id: uuidv4(),
            userId,
            summaryType,
            content,
            promptVersion: PROMPT_VERSIONS[summaryType],
            modelUsed: config.ai.model,
            confidence: 0.85, // Placeholder
            dataPointsUsed: getDataPointsUsed(data),
            generatedAt: new Date(),
            expiresAt,
        },
        update: {
            content,
            promptVersion: PROMPT_VERSIONS[summaryType],
            modelUsed: config.ai.model,
            confidence: 0.85,
            dataPointsUsed: getDataPointsUsed(data),
            generatedAt: new Date(),
            expiresAt,
        },
    });

    return {
        id: saved.id,
        summaryType: saved.summaryType as SummaryType,
        content: saved.content,
        promptVersion: saved.promptVersion,
        modelUsed: saved.modelUsed,
        confidence: saved.confidence ?? undefined,
        dataPointsUsed: saved.dataPointsUsed as string[] | undefined,
        generatedAt: saved.generatedAt,
        expiresAt: saved.expiresAt,
    };
}

/**
 * Gather all user data needed for AI summary generation
 */
async function gatherUserData(userId: string): Promise<GrowthNarrativeData> {
    const [user, dsaProblems, projects, content, githubStats, activityLogs] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId } }),
        prisma.dsaProblem.findMany({ where: { userId } }),
        prisma.project.findMany({ where: { userId } }),
        prisma.socialContent.findMany({ where: { userId } }),
        prisma.githubStats.findUnique({ where: { userId } }),
        prisma.activityLog.findMany({
            where: { userId },
            orderBy: { activityDate: 'asc' },
            take: 1,
        }),
    ]);

    if (!user) {
        throw new NotFoundError('User');
    }

    // Calculate DSA stats
    const dsaStats = {
        totalProblems: dsaProblems.length,
        byDifficulty: {
            easy: dsaProblems.filter(p => p.difficulty === 'EASY').length,
            medium: dsaProblems.filter(p => p.difficulty === 'MEDIUM').length,
            hard: dsaProblems.filter(p => p.difficulty === 'HARD').length,
        },
        topPlatforms: getTopPlatforms(dsaProblems),
        currentStreak: user.currentDsaStreak,
    };

    // Calculate project stats
    const projectStats = {
        totalProjects: projects.length,
        completedProjects: projects.filter(p => p.status === 'COMPLETED').length,
        topTechStack: getTopTechStack(projects),
        hasDeployedProjects: projects.some(p => p.isDeployed),
    };

    // Calculate content stats
    const contentStats = {
        totalPosts: content.length,
        topPlatforms: [...new Set(content.map(c => c.platform))].slice(0, 3),
        totalEngagement: content.reduce((sum, c) => sum + c.likes + c.comments, 0),
    };

    // GitHub stats
    const githubData = githubStats ? {
        totalContributions: githubStats.totalContributions,
        publicRepos: githubStats.publicRepos,
        longestStreak: githubStats.longestStreak,
        topLanguages: (githubStats.topLanguages as Record<string, number>) || {},
    } : null;

    // Time span
    const firstActivity = activityLogs.length > 0 ? activityLogs[0].activityDate : null;
    const latestActivityLogs = await prisma.activityLog.findMany({
        where: { userId },
        orderBy: { activityDate: 'desc' },
        take: 1,
    });
    const lastActivity = latestActivityLogs.length > 0 ? latestActivityLogs[0].activityDate : null;

    return {
        githubStats: githubData,
        dsaStats,
        projectStats,
        contentStats,
        timeSpan: {
            firstActivity,
            lastActivity,
        },
    };
}

/**
 * Build prompt based on summary type
 */
function buildPrompt(summaryType: SummaryType, data: GrowthNarrativeData): string {
    const baseContext = `
You are an AI assistant that helps create professional developer summaries.
Be factual, concise, and focus on growth and achievements.
Do not exaggerate or make up information.
Use recruiter-safe, professional language.
`;

    switch (summaryType) {
        case 'GROWTH_NARRATIVE':
            return `${baseContext}

Generate a growth narrative for a developer with the following data:

GitHub Stats:
- Total Contributions: ${data.githubStats?.totalContributions || 'N/A'}
- Public Repos: ${data.githubStats?.publicRepos || 'N/A'}
- Longest Streak: ${data.githubStats?.longestStreak || 'N/A'} days
- Top Languages: ${Object.keys(data.githubStats?.topLanguages || {}).slice(0, 3).join(', ') || 'N/A'}

DSA Progress:
- Total Problems Solved: ${data.dsaStats.totalProblems}
- Easy: ${data.dsaStats.byDifficulty.easy}, Medium: ${data.dsaStats.byDifficulty.medium}, Hard: ${data.dsaStats.byDifficulty.hard}
- Current Streak: ${data.dsaStats.currentStreak} days
- Top Platforms: ${data.dsaStats.topPlatforms.join(', ') || 'N/A'}

Projects:
- Total: ${data.projectStats.totalProjects}
- Completed: ${data.projectStats.completedProjects}
- Has Deployed: ${data.projectStats.hasDeployedProjects ? 'Yes' : 'No'}
- Top Tech Stack: ${data.projectStats.topTechStack.join(', ') || 'N/A'}

Content & Knowledge Sharing:
- Total Posts: ${data.contentStats.totalPosts}
- Platforms: ${data.contentStats.topPlatforms.join(', ') || 'N/A'}
- Total Engagement: ${data.contentStats.totalEngagement}

Write a 2-3 sentence narrative that highlights the developer's growth, consistency, and key strengths.
Focus on the journey and improvement, not just raw numbers.
Start with "Over the past..." or similar temporal framing.`;

        case 'RECRUITER_SUMMARY':
            return `${baseContext}

Generate a one-paragraph ATS-friendly recruiter summary for a developer with:

Technical Skills:
- Top Languages: ${Object.keys(data.githubStats?.topLanguages || {}).slice(0, 5).join(', ') || 'Various'}
- Top Tech Stack: ${data.projectStats.topTechStack.join(', ') || 'Various technologies'}

Experience Indicators:
- ${data.projectStats.totalProjects} projects (${data.projectStats.completedProjects} completed)
- ${data.dsaStats.totalProblems} DSA problems solved (${Math.round((data.dsaStats.byDifficulty.medium + data.dsaStats.byDifficulty.hard) / Math.max(data.dsaStats.totalProblems, 1) * 100)}% medium/hard)
- ${data.contentStats.totalPosts} published articles/posts
- ${data.dsaStats.currentStreak}-day active streak

Write a concise, professional summary (3-4 sentences) suitable for:
- ATS systems
- LinkedIn headlines
- Resume summaries

Include: core skills, proven impact, growth signal, and role alignment.`;

        case 'SKILL_ANALYSIS':
            return `${baseContext}

Analyze this developer's skill profile:

Languages (by usage): ${JSON.stringify(data.githubStats?.topLanguages || {})}
Tech Stack: ${data.projectStats.topTechStack.join(', ')}
DSA Topics Covered: ${data.dsaStats.totalProblems} problems across multiple platforms
Project Domains: ${data.projectStats.totalProjects} projects

Provide a brief skill analysis in 2-3 sentences covering:
1. Primary technical strengths
2. Areas of expertise
3. Suggested areas for growth`;

        default:
            throw new ValidationError('Invalid summary type');
    }
}

/**
 * Call the AI service (OpenRouter) with timeout and safety layer
 */
async function callAiService(prompt: string): Promise<string> {
    // Feature flag check - AI can be disabled entirely
    if (!config.ai.enabled) {
        return generateFallbackSummary();
    }

    if (!config.ai.openRouterApiKey) {
        // Fallback for when AI is not configured
        return generateFallbackSummary();
    }

    // Timeout configuration (30 seconds)
    const AI_TIMEOUT_MS = 30000;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${config.ai.openRouterApiKey}`,
                'HTTP-Referer': config.server.frontendUrl,
                'X-Title': 'CodeBoard',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: config.ai.model,
                messages: [
                    {
                        role: 'user',
                        content: prompt,
                    },
                ],
                max_tokens: 300, // Reduced for conciseness per product principles
                temperature: 0.6, // Slightly lower for more controlled output
            }),
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            console.error('AI service error:', response.status, await response.text());
            return generateFallbackSummary();
        }

        const data = await response.json();
        const content = data.choices[0]?.message?.content;

        if (!content || content.trim().length === 0) {
            return generateFallbackSummary();
        }

        return content.trim();
    } catch (error) {
        clearTimeout(timeoutId);

        // Handle timeout specifically
        if (error instanceof Error && error.name === 'AbortError') {
            console.error('AI service timed out after', AI_TIMEOUT_MS, 'ms');
            return generateFallbackSummary();
        }

        console.error('AI service call failed:', error);
        return generateFallbackSummary();
    }
}

/**
 * Generate fallback summary when AI is unavailable
 */
function generateFallbackSummary(): string {
    return 'This developer has been actively building their technical portfolio with consistent contributions across coding challenges, projects, and knowledge sharing. Their profile demonstrates a commitment to continuous learning and professional growth.';
}

/**
 * Get list of data points used for the summary
 */
function getDataPointsUsed(data: GrowthNarrativeData): string[] {
    const points: string[] = [];

    if (data.githubStats) points.push('github_stats');
    if (data.dsaStats.totalProblems > 0) points.push('dsa_problems');
    if (data.projectStats.totalProjects > 0) points.push('projects');
    if (data.contentStats.totalPosts > 0) points.push('social_content');

    return points;
}

/**
 * Helper: Get top platforms from DSA problems
 */
function getTopPlatforms(problems: { platform: string }[]): string[] {
    const counts = problems.reduce((acc, p) => {
        acc[p.platform] = (acc[p.platform] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([platform]) => platform);
}

/**
 * Helper: Get top tech stack from projects
 */
function getTopTechStack(projects: { techStack: string[] }[]): string[] {
    const counts = projects.flatMap(p => p.techStack).reduce((acc, tech) => {
        acc[tech] = (acc[tech] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([tech]) => tech);
}

/**
 * Invalidate a user's AI summaries (called when data changes significantly)
 */
export async function invalidateAiSummaries(userId: string, summaryTypes?: SummaryType[]): Promise<void> {
    const where = summaryTypes
        ? { userId, summaryType: { in: summaryTypes } }
        : { userId };

    await prisma.aiSummary.updateMany({
        where,
        data: {
            expiresAt: new Date(), // Force expiry
        },
    });
}

/**
 * Delete all AI summaries for a user
 */
export async function deleteUserAiSummaries(userId: string): Promise<void> {
    await prisma.aiSummary.deleteMany({
        where: { userId },
    });
}
