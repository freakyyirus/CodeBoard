// Health Check Routes
// Provides status endpoint for monitoring

import { Router, Request, Response } from 'express';
import prisma from '../config/database';

const router = Router();

interface HealthStatus {
    status: 'healthy' | 'degraded' | 'unhealthy';
    timestamp: string;
    uptime: number;
    checks: {
        database: {
            status: 'up' | 'down';
            latency?: number;
        };
        memory: {
            used: number;
            total: number;
            percentage: number;
        };
    };
}

/**
 * GET /api/health
 * Returns system health status
 */
router.get('/', async (_req: Request, res: Response) => {
    const startTime = Date.now();

    // Check database
    let dbStatus: 'up' | 'down' = 'down';
    let dbLatency: number | undefined;

    try {
        const dbStart = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        dbLatency = Date.now() - dbStart;
        dbStatus = 'up';
    } catch {
        dbStatus = 'down';
    }

    // Check memory
    const memUsage = process.memoryUsage();
    const memoryCheck = {
        used: Math.round(memUsage.heapUsed / 1024 / 1024),
        total: Math.round(memUsage.heapTotal / 1024 / 1024),
        percentage: Math.round((memUsage.heapUsed / memUsage.heapTotal) * 100),
    };

    // Determine overall status
    let overallStatus: HealthStatus['status'] = 'healthy';
    if (dbStatus === 'down') {
        overallStatus = 'unhealthy';
    } else if (memoryCheck.percentage > 90) {
        overallStatus = 'degraded';
    }

    const health: HealthStatus = {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        checks: {
            database: {
                status: dbStatus,
                latency: dbLatency,
            },
            memory: memoryCheck,
        },
    };

    const statusCode = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503;
    res.status(statusCode).json(health);
});

/**
 * GET /api/health/ready
 * Kubernetes-style readiness probe
 */
router.get('/ready', async (_req: Request, res: Response) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.status(200).json({ ready: true });
    } catch {
        res.status(503).json({ ready: false });
    }
});

/**
 * GET /api/health/live
 * Kubernetes-style liveness probe
 */
router.get('/live', (_req: Request, res: Response) => {
    res.status(200).json({ alive: true });
});

export default router;
