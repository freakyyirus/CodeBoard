// Profile Controller - Handles public profile and analytics endpoints

import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import * as profileService from '../services/profile.service';
import * as recruiterService from '../services/recruiter.service';

/**
 * Get public profile by username
 * GET /api/profile/:username
 */
export async function getPublicProfile(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const username = req.params.username as string;
        const isRecruiterMode = req.query.recruiter === 'true' || req.query.mode === 'recruiter';

        const profile = await recruiterService.getPublicProfile(username, isRecruiterMode);

        // Track profile view (don't await, fire and forget)
        const viewerFingerprint = generateViewerFingerprint(req);
        profileService.trackProfileView(
            profile.user.id,
            {
                source: (req.query.source as string) || getSourceFromReferrer(req),
            },
            viewerFingerprint
        ).catch(console.error);

        res.json({
            success: true,
            message: 'Profile retrieved successfully',
            data: profile,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Track project click
 * POST /api/profile/projects/:projectId/click
 */
export async function trackProjectClick(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const projectId = req.params.projectId as string;
        const { clickType, referrer } = req.body;

        await profileService.trackProjectClick(projectId, {
            clickType: clickType || 'GITHUB_LINK',
            referrer,
        });

        res.json({
            success: true,
            message: 'Click tracked',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get profile analytics for authenticated user
 * GET /api/profile/analytics
 */
export async function getProfileAnalytics(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const period = (req.query.period as 'week' | 'month' | 'year') || 'month';

        const analytics = await profileService.getProfileAnalytics(userId, period);

        res.json({
            success: true,
            message: 'Analytics retrieved successfully',
            data: analytics,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get quick stats for dashboard
 * GET /api/profile/analytics/quick
 */
export async function getQuickStats(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const stats = await profileService.getQuickStats(userId);

        res.json({
            success: true,
            message: 'Quick stats retrieved successfully',
            data: stats,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Update view duration (called when user leaves page)
 * POST /api/profile/:username/view-complete
 */
export async function completeProfileView(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { username } = req.params;
        const { duration, sectionsViewed } = req.body;

        // We could update the last view record here
        // For now, just acknowledge the request
        console.log(`Profile view completed: ${username}, duration: ${duration}s, sections: ${sectionsViewed?.join(', ')}`);

        res.json({
            success: true,
            message: 'View recorded',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get shareable profile URL
 * GET /api/profile/share-url
 */
export async function getShareUrl(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        // Get user's username
        const prisma = (await import('../config/database')).default;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { username: true },
        });

        if (!user) {
            res.status(404).json({
                success: false,
                message: 'User not found',
            });
            return;
        }

        const recruiterMode = req.query.recruiter === 'true';
        const url = recruiterService.getShareableProfileUrl(user.username, recruiterMode);

        res.json({
            success: true,
            message: 'Shareable URL generated',
            data: {
                url,
                recruiterModeUrl: recruiterService.getShareableProfileUrl(user.username, true),
                normalUrl: recruiterService.getShareableProfileUrl(user.username, false),
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Helper: Generate a fingerprint for visitor tracking (anonymized)
 */
function generateViewerFingerprint(req: Request): string {
    const data = [
        req.ip || '',
        req.headers['user-agent'] || '',
        req.headers['accept-language'] || '',
    ].join('|');

    return crypto.createHash('sha256').update(data).digest('hex').substring(0, 16);
}

/**
 * Helper: Get source from referrer header
 */
function getSourceFromReferrer(req: Request): string {
    const referrer = req.headers.referer || req.headers.referrer;

    if (!referrer) return 'direct';

    try {
        const url = new URL(referrer as string);
        const host = url.hostname.toLowerCase();

        if (host.includes('linkedin')) return 'linkedin';
        if (host.includes('twitter') || host.includes('x.com')) return 'twitter';
        if (host.includes('github')) return 'github';
        if (host.includes('google')) return 'google';

        return host;
    } catch {
        return 'direct';
    }
}
