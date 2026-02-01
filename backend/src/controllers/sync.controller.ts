// Sync Controller - Handles platform synchronization endpoints

import { Request, Response, NextFunction } from 'express';
import * as syncService from '../services/sync.service';
import { PlatformType } from '../types';

const VALID_PLATFORMS: PlatformType[] = [
    'GITHUB', 'LEETCODE', 'CODEFORCES', 'GEEKSFORGEEKS',
    'LINKEDIN', 'MEDIUM', 'DEVTO', 'HASHNODE', 'TWITTER'
];

/**
 * Trigger a manual sync for a platform
 * POST /api/platforms/:platform/sync
 */
export async function triggerSync(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const platform = (req.params.platform as string).toUpperCase() as PlatformType;

        if (!VALID_PLATFORMS.includes(platform)) {
            res.status(400).json({
                success: false,
                message: `Invalid platform. Valid options: ${VALID_PLATFORMS.join(', ')}`,
            });
            return;
        }

        const result = await syncService.startPlatformSync(userId, platform, 'MANUAL');

        res.json({
            success: true,
            message: 'Sync started',
            data: result,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get sync status for a platform
 * GET /api/platforms/:platform/sync-status
 */
export async function getSyncStatus(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const platform = (req.params.platform as string).toUpperCase() as PlatformType;

        if (!VALID_PLATFORMS.includes(platform)) {
            res.status(400).json({
                success: false,
                message: `Invalid platform. Valid options: ${VALID_PLATFORMS.join(', ')}`,
            });
            return;
        }

        const status = await syncService.getPlatformSyncStatus(userId, platform);

        res.json({
            success: true,
            message: 'Sync status retrieved',
            data: status,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get all platform sync statuses
 * GET /api/platforms/sync-status
 */
export async function getAllSyncStatuses(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const statuses = await syncService.getAllPlatformSyncStatuses(userId);

        res.json({
            success: true,
            message: 'All sync statuses retrieved',
            data: statuses,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get sync history for a platform
 * GET /api/platforms/:platform/sync-history
 */
export async function getSyncHistory(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const platform = (req.params.platform as string).toUpperCase() as PlatformType;
        const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);

        if (!VALID_PLATFORMS.includes(platform)) {
            res.status(400).json({
                success: false,
                message: `Invalid platform. Valid options: ${VALID_PLATFORMS.join(', ')}`,
            });
            return;
        }

        const history = await syncService.getSyncHistory(userId, platform, limit);

        res.json({
            success: true,
            message: 'Sync history retrieved',
            data: history,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Cancel a pending or in-progress sync
 * POST /api/platforms/sync/:syncId/cancel
 */
export async function cancelSync(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const syncId = req.params.syncId as string;

        await syncService.cancelSync(syncId, userId);

        res.json({
            success: true,
            message: 'Sync cancelled',
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Sync all linked platforms
 * POST /api/platforms/sync-all
 */
export async function syncAllPlatforms(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        // Get all platform statuses
        const statuses = await syncService.getAllPlatformSyncStatuses(userId);

        // Start sync for all linked platforms
        const results = await Promise.all(
            statuses
                .filter(s => s.isLinked)
                .map(async (s) => {
                    try {
                        return await syncService.startPlatformSync(userId, s.platform, 'MANUAL');
                    } catch (error) {
                        return {
                            platform: s.platform,
                            syncStatus: 'FAILED' as const,
                            errorMessage: error instanceof Error ? error.message : 'Failed to start sync',
                        };
                    }
                })
        );

        res.json({
            success: true,
            message: 'Sync started for all linked platforms',
            data: results,
        });
    } catch (error) {
        next(error);
    }
}
