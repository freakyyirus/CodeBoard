// Project Routes

import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Analytics and special routes (placed before /:id to avoid conflict)
router.get('/analytics', projectController.getAnalytics);
router.get('/featured', projectController.getFeaturedProjects);
router.post('/reorder', projectController.reorderProjects);

// CRUD operations
router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProject);
router.patch('/:id', projectController.updateProject);
router.delete('/:id', projectController.deleteProject);
router.post('/:id/toggle-featured', projectController.toggleFeatured);

export default router;
