// User Routes

import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { requireAuth, optionalAuth } from '../middlewares/auth.middleware';

const router = Router();

// Protected routes
router.get('/profile', requireAuth, userController.getProfile);
router.patch('/profile', requireAuth, userController.updateProfile);
router.get('/dashboard', requireAuth, userController.getDashboard);
router.get('/score-history', requireAuth, userController.getScoreHistory);
router.post('/platform-links', requireAuth, userController.upsertPlatformLink);
router.delete('/platform-links/:platform', requireAuth, userController.removePlatformLink);
router.patch('/username', requireAuth, userController.updateUsername);

// Semi-public routes (works with or without auth)
router.get('/check-username/:username', optionalAuth, userController.checkUsername);

// Public routes
router.get('/:username', userController.getPublicProfile);

export default router;
