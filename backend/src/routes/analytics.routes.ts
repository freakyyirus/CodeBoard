// Analytics Routes

import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Score endpoints
router.get('/scores', analyticsController.getScores);
router.post('/refresh', analyticsController.refreshScores);
router.get('/explanation', analyticsController.getScoreExplanation);
router.get('/history', analyticsController.getScoreHistory);

// Dashboard endpoints
router.get('/dashboard', analyticsController.getDashboardAnalytics);
router.get('/overview', analyticsController.getOverview);

export default router;
