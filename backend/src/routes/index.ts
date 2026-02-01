// Route Index - Combines all routes

import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import dsaRoutes from './dsa.routes';
import projectRoutes from './project.routes';
import contentRoutes from './content.routes';
import dailyRoutes from './daily.routes';
import analyticsRoutes from './analytics.routes';
import healthRoutes from './health.routes';
// Phase-2 routes
import aiRoutes from './ai.routes';
import profileRoutes from './profile.routes';
import recruiterRoutes from './recruiter.routes';
import platformsRoutes from './platforms.routes';

const router = Router();

// Health check (first, no auth required)
router.use('/health', healthRoutes);

// Auth routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);

// Core feature routes
router.use('/dsa', dsaRoutes);
router.use('/projects', projectRoutes);
router.use('/content', contentRoutes);
router.use('/daily', dailyRoutes);
router.use('/analytics', analyticsRoutes);

// Phase-2 routes
router.use('/ai', aiRoutes);
router.use('/profile', profileRoutes);
router.use('/settings/recruiter-mode', recruiterRoutes);
router.use('/platforms', platformsRoutes);

export default router;

