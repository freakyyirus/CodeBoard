// Platform Sync Routes - Routes for platform synchronization

import { Router } from 'express';
import * as syncController from '../controllers/sync.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All sync routes require authentication
router.use(authenticate);

// Get all platform sync statuses
router.get('/sync-status', syncController.getAllSyncStatuses);

// Sync all linked platforms
router.post('/sync-all', syncController.syncAllPlatforms);

// Platform-specific routes
router.post('/:platform/sync', syncController.triggerSync);
router.get('/:platform/sync-status', syncController.getSyncStatus);
router.get('/:platform/sync-history', syncController.getSyncHistory);

// Cancel a sync
router.post('/sync/:syncId/cancel', syncController.cancelSync);

export default router;
