// Recruiter Mode Controller - Handles recruiter mode settings

import { Request, Response, NextFunction } from 'express';
import * as recruiterService from '../services/recruiter.service';

/**
 * Get recruiter mode settings
 * GET /api/settings/recruiter-mode
 */
export async function getSettings(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const settings = await recruiterService.getRecruiterModeSettings(userId);

        res.json({
            success: true,
            message: 'Recruiter mode settings retrieved',
            data: settings,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Update recruiter mode settings
 * PUT /api/settings/recruiter-mode
 */
export async function updateSettings(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;
        const updates = req.body;

        const settings = await recruiterService.updateRecruiterModeSettings(userId, updates);

        res.json({
            success: true,
            message: 'Recruiter mode settings updated',
            data: settings,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Toggle recruiter mode on/off
 * POST /api/settings/recruiter-mode/toggle
 */
export async function toggleMode(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        const isEnabled = await recruiterService.toggleRecruiterMode(userId);

        res.json({
            success: true,
            message: `Recruiter mode ${isEnabled ? 'enabled' : 'disabled'}`,
            data: { isEnabled },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Reset recruiter mode settings to defaults
 * POST /api/settings/recruiter-mode/reset
 */
export async function resetSettings(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const userId = req.user!.userId;

        // Delete existing settings
        await recruiterService.deleteRecruiterModeSettings(userId);

        // Get new default settings
        const settings = await recruiterService.getRecruiterModeSettings(userId);

        res.json({
            success: true,
            message: 'Recruiter mode settings reset to defaults',
            data: settings,
        });
    } catch (error) {
        next(error);
    }
}
