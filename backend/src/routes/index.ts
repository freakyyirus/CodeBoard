// Route Index - Combines all routes

import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import dsaRoutes from './dsa.routes';
import projectRoutes from './project.routes';
import contentRoutes from './content.routes';
import dailyRoutes from './daily.routes';
import analyticsRoutes from './analytics.routes';
// New Phase-2 routes
import aiRoutes from './ai.routes';
import profileRoutes from './profile.routes';
import recruiterRoutes from './recruiter.routes';
import platformsRoutes from './platforms.routes';

const router = Router();

// Mount all route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/dsa', dsaRoutes);
router.use('/projects', projectRoutes);
router.use('/content', contentRoutes);
router.use('/daily', dailyRoutes);
router.use('/analytics', analyticsRoutes);

// New Phase-2 routes
router.use('/ai', aiRoutes);
router.use('/profile', profileRoutes);
router.use('/settings/recruiter-mode', recruiterRoutes);
router.use('/platforms', platformsRoutes);

// Health check endpoint
router.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: 'codeboard-api',
        version: '2.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            dsa: '/api/dsa',
            projects: '/api/projects',
            content: '/api/content',
            daily: '/api/daily',
            analytics: '/api/analytics',
            // New endpoints
            ai: '/api/ai',
            profile: '/api/profile',
            recruiterMode: '/api/settings/recruiter-mode',
            platforms: '/api/platforms',
        },
    });
});

export default router;

