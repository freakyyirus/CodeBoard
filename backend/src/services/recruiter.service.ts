// Recruiter Mode Service - Public profile and recruiter view management
// Handles recruiter-friendly profile display and settings

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { createError } from '../middlewares/error.middleware';
import { getAiSummary } from './ai.service';
import {
    RecruiterModeSettingsDTO,
    RecruiterModeSettings,
    PublicProfile,
} from '../types';

/**
 * Get or create recruiter mode settings for a user
 */
export async function getRecruiterModeSettings(userId: string): Promise<RecruiterModeSettings> {
    let settings = await prisma.recruiterModeSettings.findUnique({
        where: { userId },
    });

    if (!settings) {
        // Create default settings
        settings = await prisma.recruiterModeSettings.create({
            data: {
                id: uuidv4(),
                userId,
                isEnabled: false,
                showAiSummary: true,
                showBestProjects: true,
                showDsaSnapshot: true,
                showDevSnapshot: true,
                showContactCta: true,
                hideRawStats: true,
                hideStreaks: false,
            },
        });
    }

    return {
        id: settings.id,
        userId: settings.userId,
        isEnabled: settings.isEnabled,
        showAiSummary: settings.showAiSummary,
        showBestProjects: settings.showBestProjects,
        showDsaSnapshot: settings.showDsaSnapshot,
        showDevSnapshot: settings.showDevSnapshot,
        showContactCta: settings.showContactCta,
        contactEmail: settings.contactEmail || undefined,
        calendlyUrl: settings.calendlyUrl || undefined,
        linkedInUrl: settings.linkedInUrl || undefined,
        hideRawStats: settings.hideRawStats,
        hideStreaks: settings.hideStreaks,
    };
}

/**
 * Update recruiter mode settings
 */
export async function updateRecruiterModeSettings(
    userId: string,
    updates: RecruiterModeSettingsDTO
): Promise<RecruiterModeSettings> {
    // Ensure settings exist
    await getRecruiterModeSettings(userId);

    const updated = await prisma.recruiterModeSettings.update({
        where: { userId },
        data: {
            ...(updates.isEnabled !== undefined && { isEnabled: updates.isEnabled }),
            ...(updates.showAiSummary !== undefined && { showAiSummary: updates.showAiSummary }),
            ...(updates.showBestProjects !== undefined && { showBestProjects: updates.showBestProjects }),
            ...(updates.showDsaSnapshot !== undefined && { showDsaSnapshot: updates.showDsaSnapshot }),
            ...(updates.showDevSnapshot !== undefined && { showDevSnapshot: updates.showDevSnapshot }),
            ...(updates.showContactCta !== undefined && { showContactCta: updates.showContactCta }),
            ...(updates.contactEmail !== undefined && { contactEmail: updates.contactEmail }),
            ...(updates.calendlyUrl !== undefined && { calendlyUrl: updates.calendlyUrl }),
            ...(updates.linkedInUrl !== undefined && { linkedInUrl: updates.linkedInUrl }),
            ...(updates.hideRawStats !== undefined && { hideRawStats: updates.hideRawStats }),
            ...(updates.hideStreaks !== undefined && { hideStreaks: updates.hideStreaks }),
        },
    });

    return {
        id: updated.id,
        userId: updated.userId,
        isEnabled: updated.isEnabled,
        showAiSummary: updated.showAiSummary,
        showBestProjects: updated.showBestProjects,
        showDsaSnapshot: updated.showDsaSnapshot,
        showDevSnapshot: updated.showDevSnapshot,
        showContactCta: updated.showContactCta,
        contactEmail: updated.contactEmail || undefined,
        calendlyUrl: updated.calendlyUrl || undefined,
        linkedInUrl: updated.linkedInUrl || undefined,
        hideRawStats: updated.hideRawStats,
        hideStreaks: updated.hideStreaks,
    };
}

/**
 * Get public profile by username
 * Supports both recruiter mode and full view
 */
export async function getPublicProfile(
    username: string,
    isRecruiterMode: boolean = false
): Promise<PublicProfile> {
    // Get user with related data
    const user = await prisma.user.findUnique({
        where: { username: username.toLowerCase() },
        include: {
            recruiterModeSettings: true,
            projects: {
                where: {
                    OR: [
                        { isFeatured: true },
                        { status: 'COMPLETED' },
                    ],
                },
                orderBy: [
                    { isFeatured: 'desc' },
                    { displayOrder: 'asc' },
                    { createdAt: 'desc' },
                ],
                take: 6,
            },
            githubStats: true,
            dsaProblems: true,
            socialContents: true,
        },
    });

    if (!user) {
        throw createError('Profile not found', 404);
    }

    if (!user.isActive) {
        throw createError('Profile is not available', 403);
    }

    // Determine if we should use recruiter mode
    const settings = user.recruiterModeSettings;
    const useRecruiterMode = isRecruiterMode && settings?.isEnabled;

    // Build base profile
    const profile: PublicProfile = {
        user: {
            id: user.id,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            avatarUrl: user.avatarUrl || undefined,
            bio: user.bio || undefined,
            location: user.location || undefined,
            website: user.website || undefined,
            currentRole: user.currentRole || undefined,
            availableForHire: user.availableForHire,
        },
        isRecruiterMode: useRecruiterMode ?? false,
        featuredProjects: user.projects.slice(0, useRecruiterMode ? 3 : 6).map(p => ({
            id: p.id,
            title: p.title,
            description: p.description,
            techStack: p.techStack,
            githubUrl: p.githubUrl || undefined,
            liveUrl: p.liveUrl || undefined,
            complexity: p.complexity,
        })),
    };

    // Add AI summary if enabled
    if (settings?.showAiSummary || !useRecruiterMode) {
        try {
            const summary = await getAiSummary(
                user.id,
                useRecruiterMode ? 'RECRUITER_SUMMARY' : 'GROWTH_NARRATIVE',
                false
            );
            profile.aiSummary = summary.content;
        } catch {
            // Silently fail - AI summary is optional
        }
    }

    // Add DSA snapshot
    if (settings?.showDsaSnapshot !== false) {
        const dsaProblems = user.dsaProblems;
        const platformCounts = dsaProblems.reduce((acc, p) => {
            acc[p.platform] = (acc[p.platform] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        profile.dsaSnapshot = {
            totalProblems: dsaProblems.length,
            byDifficulty: {
                easy: dsaProblems.filter(p => p.difficulty === 'EASY').length,
                medium: dsaProblems.filter(p => p.difficulty === 'MEDIUM').length,
                hard: dsaProblems.filter(p => p.difficulty === 'HARD').length,
            },
            currentStreak: user.currentDsaStreak,
            topPlatforms: Object.entries(platformCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([platform]) => platform),
        };
    }

    // Add dev snapshot
    if (settings?.showDevSnapshot !== false) {
        const techStackCounts = user.projects.flatMap(p => p.techStack).reduce((acc, tech) => {
            acc[tech] = (acc[tech] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const topLanguages = user.githubStats?.topLanguages as Record<string, number> || {};

        profile.devSnapshot = {
            totalProjects: user.projects.length,
            topTechStack: Object.entries(techStackCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([tech]) => tech),
            totalContributions: user.githubStats?.totalContributions || 0,
            topLanguages: Object.entries(topLanguages)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([lang]) => lang),
        };
    }

    // Add contact info if enabled
    if (settings?.showContactCta && useRecruiterMode) {
        profile.contact = {
            email: settings.contactEmail || undefined,
            calendlyUrl: settings.calendlyUrl || undefined,
            linkedInUrl: settings.linkedInUrl || undefined,
        };
    }

    // Add full stats only when NOT in recruiter mode
    if (!useRecruiterMode) {
        profile.fullStats = {
            githubStats: user.githubStats,
            dsaStats: {
                problems: user.dsaProblems.map(p => ({
                    id: p.id,
                    title: p.title,
                    platform: p.platform,
                    difficulty: p.difficulty,
                    solvedAt: p.solvedAt,
                })),
            },
            contentStats: {
                posts: user.socialContents.map(c => ({
                    id: c.id,
                    platform: c.platform,
                    title: c.title,
                    contentUrl: c.contentUrl,
                    publishedAt: c.publishedAt,
                    likes: c.likes,
                    comments: c.comments,
                })),
            },
            scores: {
                skillStrength: user.skillStrengthScore,
                developerReadiness: user.developerReadinessScore,
                personalBrand: user.personalBrandScore,
                dailyEngagement: user.dailyEngagementScore,
                overall: user.overallProfileScore,
            },
        };
    }

    return profile;
}

/**
 * Get shareable profile URL
 */
export function getShareableProfileUrl(username: string, recruiterMode: boolean = false): string {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const url = `${baseUrl}/u/${username}`;
    return recruiterMode ? `${url}?mode=recruiter` : url;
}

/**
 * Toggle recruiter mode on/off
 */
export async function toggleRecruiterMode(userId: string): Promise<boolean> {
    const settings = await getRecruiterModeSettings(userId);

    const updated = await prisma.recruiterModeSettings.update({
        where: { userId },
        data: { isEnabled: !settings.isEnabled },
    });

    return updated.isEnabled;
}

/**
 * Delete recruiter mode settings (GDPR compliance)
 */
export async function deleteRecruiterModeSettings(userId: string): Promise<void> {
    await prisma.recruiterModeSettings.deleteMany({
        where: { userId },
    });
}
