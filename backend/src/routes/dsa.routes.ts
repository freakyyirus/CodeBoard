// DSA Routes

import { Router } from 'express';
import * as dsaController from '../controllers/dsa.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Analytics (placed before /:id to avoid conflict)
router.get('/analytics', dsaController.getAnalytics);
router.get('/topic-strength', dsaController.getTopicStrength);

// CRUD operations
router.post('/problems', dsaController.createProblem);
router.get('/problems', dsaController.getProblems);
router.get('/problems/:id', dsaController.getProblem);
router.patch('/problems/:id', dsaController.updateProblem);
router.delete('/problems/:id', dsaController.deleteProblem);

export default router;
