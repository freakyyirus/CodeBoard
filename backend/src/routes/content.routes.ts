// Content Routes

import { Router } from 'express';
import * as contentController from '../controllers/content.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Analytics first (before :id to avoid conflict)
router.get('/analytics', contentController.getAnalytics);

// CRUD operations
router.post('/', contentController.createContent);
router.get('/', contentController.getContents);
router.get('/:id', contentController.getContent);
router.patch('/:id', contentController.updateContent);
router.delete('/:id', contentController.deleteContent);
router.post('/:id/toggle-featured', contentController.toggleFeatured);

export default router;
