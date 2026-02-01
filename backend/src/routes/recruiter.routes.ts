// Recruiter Mode Routes - Settings for recruiter view

import { Router } from 'express';
import * as recruiterController from '../controllers/recruiter.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

// All recruiter mode routes require authentication
router.use(authenticate);

// Get recruiter mode settings
router.get('/', recruiterController.getSettings);

// Update recruiter mode settings
router.put('/', recruiterController.updateSettings);

// Toggle recruiter mode on/off
router.post('/toggle', recruiterController.toggleMode);

// Reset settings to defaults
router.post('/reset', recruiterController.resetSettings);

export default router;
