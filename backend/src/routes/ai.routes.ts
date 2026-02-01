// AI Routes - Routes for AI-powered features

import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All AI routes require authentication
router.use(authenticate);

// Generate growth narrative
router.post('/generate-narrative', aiController.generateNarrative);

// Generate recruiter summary
router.post('/generate-recruiter-summary', aiController.generateRecruiterSummary);

// Generate skill analysis
router.post('/skill-analysis', aiController.generateSkillAnalysis);

// Get all summaries
router.get('/summaries', aiController.getAllSummaries);

// Invalidate all summaries (force regeneration)
router.post('/invalidate', aiController.invalidateSummaries);

export default router;
