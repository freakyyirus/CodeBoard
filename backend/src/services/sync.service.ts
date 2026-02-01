// Platform Sync Service - Tracking and managing platform data synchronization
// Handles sync status tracking and provides adapters for future platform integrations

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { createError } from '../middlewares/error.middleware';
import {
    PlatformType,
    SyncStatus,
    SyncType,
    PlatformSyncResult,
    PlatformSyncStatusResponse,
} from '../types';

/**
 * Start a platform sync operation
 */
export async function startPlatformSync(
    userId: string,
    platform: PlatformType,
    syncType: SyncType = 'MANUAL'
): Promise<PlatformSyncResult> {
    // Check if there's already a sync in progress
    const existingSync = await prisma.platformSyncLog.findFirst({
        where: {
            userId,
            platform,
            syncStatus: 'IN_PROGRESS',
        },
    });

    if (existingSync) {
        throw createError('Sync already in progress for this platform', 409);
    }

    // Create sync log entry
    const syncLog = await prisma.platformSyncLog.create({
        data: {
            id: uuidv4(),
            userId,
            platform,
            syncStatus: 'PENDING',
            syncType,
            itemsSynced: 0,
            startedAt: new Date(),
        },
    });

    // Start async sync process
    performSync(syncLog.id, userId, platform).catch(error => {
        console.error(`Sync failed for ${platform}:`, error);
    });

    return {
        id: syncLog.id,
        platform: syncLog.platform as PlatformType,
        syncStatus: syncLog.syncStatus as SyncStatus,
        syncType: syncLog.syncType as SyncType,
        itemsSynced: syncLog.itemsSynced,
        errorMessage: syncLog.errorMessage || undefined,
        startedAt: syncLog.startedAt,
        completedAt: syncLog.completedAt || undefined,
    };
}

/**
 * Perform the actual sync operation (async)
 */
async function performSync(
    syncLogId: string,
    userId: string,
    platform: PlatformType
): Promise<void> {
    try {
        // Update status to IN_PROGRESS
        await prisma.platformSyncLog.update({
            where: { id: syncLogId },
            data: { syncStatus: 'IN_PROGRESS' },
        });

        // Get platform link to find username
        const platformLink = await prisma.platformLink.findUnique({
            where: {
                userId_platform: {
                    userId,
                    platform,
                },
            },
        });

        if (!platformLink) {
            throw new Error('Platform not linked');
        }

        // Perform platform-specific sync
        let itemsSynced = 0;

        switch (platform) {
            case 'GITHUB':
                itemsSynced = await syncGitHub(userId, platformLink.username || '');
                break;
            case 'LEETCODE':
                itemsSynced = await syncLeetCode(userId, platformLink.username || '');
                break;
            case 'CODEFORCES':
                itemsSynced = await syncCodeforces(userId, platformLink.username || '');
                break;
            // Add more platforms here
            default:
                itemsSynced = 0;
        }

        // Update sync log with success
        await prisma.platformSyncLog.update({
            where: { id: syncLogId },
            data: {
                syncStatus: 'SUCCESS',
                itemsSynced,
                completedAt: new Date(),
            },
        });

        // Update platform link last synced
        await prisma.platformLink.update({
            where: {
                userId_platform: {
                    userId,
                    platform,
                },
            },
            data: { lastSynced: new Date() },
        });

    } catch (error) {
        // Update sync log with failure
        await prisma.platformSyncLog.update({
            where: { id: syncLogId },
            data: {
                syncStatus: 'FAILED',
                errorMessage: error instanceof Error ? error.message : 'Unknown error',
                completedAt: new Date(),
            },
        });
    }
}

/**
 * GitHub sync implementation (placeholder)
 */
async function syncGitHub(userId: string, username: string): Promise<number> {
    // TODO: Implement actual GitHub API sync
    // For now, return mock data
    console.log(`Syncing GitHub for user ${userId} (${username})`);

    // This would fetch from GitHub API and update GithubStats model
    // await prisma.githubStats.upsert({ ... });

    return 0; // Return number of items synced
}

/**
 * LeetCode sync implementation (placeholder)
 */
async function syncLeetCode(userId: string, username: string): Promise<number> {
    // TODO: Implement actual LeetCode API/scraping sync
    console.log(`Syncing LeetCode for user ${userId} (${username})`);

    // This would fetch from LeetCode API and update DsaProblem model
    // await prisma.dsaProblem.createMany({ ... });

    return 0;
}

/**
 * Codeforces sync implementation (placeholder)
 */
async function syncCodeforces(userId: string, username: string): Promise<number> {
    // TODO: Implement actual Codeforces API sync
    console.log(`Syncing Codeforces for user ${userId} (${username})`);

    return 0;
}

/**
 * Get sync status for a platform
 */
export async function getPlatformSyncStatus(
    userId: string,
    platform: PlatformType
): Promise<PlatformSyncStatusResponse> {
    const platformLink = await prisma.platformLink.findUnique({
        where: {
            userId_platform: {
                userId,
                platform,
            },
        },
    });

    const latestSync = await prisma.platformSyncLog.findFirst({
        where: { userId, platform },
        orderBy: { startedAt: 'desc' },
    });

    return {
        platform,
        isLinked: !!platformLink,
        username: platformLink?.username || undefined,
        lastSynced: platformLink?.lastSynced || undefined,
        latestSync: latestSync ? {
            id: latestSync.id,
            platform: latestSync.platform as PlatformType,
            syncStatus: latestSync.syncStatus as SyncStatus,
            syncType: latestSync.syncType as SyncType,
            itemsSynced: latestSync.itemsSynced,
            errorMessage: latestSync.errorMessage || undefined,
            startedAt: latestSync.startedAt,
            completedAt: latestSync.completedAt || undefined,
        } : undefined,
    };
}

/**
 * Get all platform sync statuses for a user
 */
export async function getAllPlatformSyncStatuses(
    userId: string
): Promise<PlatformSyncStatusResponse[]> {
    const platforms: PlatformType[] = [
        'GITHUB', 'LEETCODE', 'CODEFORCES', 'GEEKSFORGEEKS',
        'LINKEDIN', 'MEDIUM', 'DEVTO', 'HASHNODE', 'TWITTER'
    ];

    const statuses = await Promise.all(
        platforms.map(platform => getPlatformSyncStatus(userId, platform))
    );

    return statuses;
}

/**
 * Get sync history for a platform
 */
export async function getSyncHistory(
    userId: string,
    platform: PlatformType,
    limit: number = 10
): Promise<PlatformSyncResult[]> {
    const logs = await prisma.platformSyncLog.findMany({
        where: { userId, platform },
        orderBy: { startedAt: 'desc' },
        take: limit,
    });

    return logs.map(log => ({
        id: log.id,
        platform: log.platform as PlatformType,
        syncStatus: log.syncStatus as SyncStatus,
        syncType: log.syncType as SyncType,
        itemsSynced: log.itemsSynced,
        errorMessage: log.errorMessage || undefined,
        startedAt: log.startedAt,
        completedAt: log.completedAt || undefined,
    }));
}

/**
 * Clean up old sync logs (older than 30 days)
 */
export async function cleanupOldSyncLogs(): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await prisma.platformSyncLog.deleteMany({
        where: {
            startedAt: { lt: thirtyDaysAgo },
            syncStatus: { in: ['SUCCESS', 'FAILED'] },
        },
    });

    return result.count;
}

/**
 * Cancel a pending or in-progress sync
 */
export async function cancelSync(syncId: string, userId: string): Promise<void> {
    const sync = await prisma.platformSyncLog.findUnique({
        where: { id: syncId },
    });

    if (!sync) {
        throw createError('Sync not found', 404);
    }

    if (sync.userId !== userId) {
        throw createError('Not authorized', 403);
    }

    if (!['PENDING', 'IN_PROGRESS'].includes(sync.syncStatus)) {
        throw createError('Sync cannot be cancelled', 400);
    }

    await prisma.platformSyncLog.update({
        where: { id: syncId },
        data: {
            syncStatus: 'FAILED',
            errorMessage: 'Cancelled by user',
            completedAt: new Date(),
        },
    });
}

/**
 * Delete all sync logs for a user (GDPR compliance)
 */
export async function deleteUserSyncLogs(userId: string): Promise<void> {
    await prisma.platformSyncLog.deleteMany({
        where: { userId },
    });
}
