// Profile Routes - Routes for public profiles and analytics

import { Router } from 'express';
import * as profileController from '../controllers/profile.controller';
import { authenticate, optionalAuth } from '../middlewares/auth.middleware';

const router = Router();

// Public profile (no auth required, optional tracking)
router.get('/:username', optionalAuth, profileController.getPublicProfile);

// Complete view (update duration, sections viewed)
router.post('/:username/view-complete', profileController.completeProfileView);

// Track project click (no auth required)
router.post('/projects/:projectId/click', profileController.trackProjectClick);

// Protected routes - require authentication
router.get('/analytics', authenticate, profileController.getProfileAnalytics);
router.get('/analytics/quick', authenticate, profileController.getQuickStats);
router.get('/share-url', authenticate, profileController.getShareUrl);

export default router;
