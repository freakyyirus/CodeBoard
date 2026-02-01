// Daily Task Routes

import { Router } from 'express';
import * as dailyController from '../controllers/daily.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Summary and overview routes
router.get('/summary', dailyController.getDailySummary);
router.get('/weekly', dailyController.getWeeklyOverview);

// Task CRUD
router.post('/tasks', dailyController.createTask);
router.get('/tasks', dailyController.getTasks);
router.patch('/tasks/:id', dailyController.updateTask);
router.delete('/tasks/:id', dailyController.deleteTask);

// Task completion
router.post('/tasks/:id/complete', dailyController.completeTask);
router.post('/tasks/:id/uncomplete', dailyController.uncompleteTask);

export default router;
