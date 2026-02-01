// Authentication Service - Business Logic for Auth Operations

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { hashPassword, comparePassword, validatePasswordStrength } from '../utils/password';
import { generateTokenPair, verifyRefreshToken, isRefreshTokenValid, revokeRefreshToken, revokeAllUserTokens } from '../utils/jwt';
import { RegisterDTO, LoginDTO, AuthResponse, SafeUser, JwtPayload } from '../types';
import { createError } from '../middlewares/error.middleware';

/**
 * Remove sensitive fields from user object
 */
function sanitizeUser(user: { passwordHash: string;[key: string]: unknown }): SafeUser {
    const { passwordHash: _, ...safeUser } = user;
    return safeUser as SafeUser;
}

/**
 * Register a new user
 */
export async function registerUser(data: RegisterDTO): Promise<AuthResponse> {
    // Validate password strength
    const passwordValidation = validatePasswordStrength(data.password);
    if (!passwordValidation.valid) {
        throw createError(passwordValidation.errors.join('. '), 400);
    }

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
    });
    if (existingEmail) {
        throw createError('Email already registered', 409);
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
        where: { username: data.username.toLowerCase() },
    });
    if (existingUsername) {
        throw createError('Username already taken', 409);
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
        data: {
            id: uuidv4(),
            email: data.email.toLowerCase(),
            passwordHash,
            firstName: data.firstName,
            lastName: data.lastName,
            username: data.username.toLowerCase(),
        },
    });

    // Generate tokens
    const payload: JwtPayload = {
        userId: user.id,
        email: user.email,
        username: user.username,
    };
    const tokens = await generateTokenPair(payload);

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId: user.id,
            activityType: 'LOGIN',
            activityDate: new Date(),
            description: 'Account created and logged in',
        },
    });

    return {
        user: sanitizeUser(user),
        tokens,
    };
}

/**
 * Login user
 */
export async function loginUser(data: LoginDTO): Promise<AuthResponse> {
    // Find user by email
    const user = await prisma.user.findUnique({
        where: { email: data.email.toLowerCase() },
    });

    if (!user) {
        throw createError('Invalid email or password', 401);
    }

    if (!user.isActive) {
        throw createError('Account is deactivated', 403);
    }

    // Verify password
    const isValidPassword = await comparePassword(data.password, user.passwordHash);
    if (!isValidPassword) {
        throw createError('Invalid email or password', 401);
    }

    // Update last login
    await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const payload: JwtPayload = {
        userId: user.id,
        email: user.email,
        username: user.username,
    };
    const tokens = await generateTokenPair(payload);

    // Log activity
    await prisma.activityLog.create({
        data: {
            id: uuidv4(),
            userId: user.id,
            activityType: 'LOGIN',
            activityDate: new Date(),
            description: 'User logged in',
        },
    });

    return {
        user: sanitizeUser(user),
        tokens,
    };
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    // Verify the refresh token signature
    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
        throw createError('Invalid refresh token', 401);
    }

    // Check if token exists in database and is not expired
    const isValid = await isRefreshTokenValid(refreshToken);
    if (!isValid) {
        throw createError('Refresh token expired or revoked', 401);
    }

    // Revoke old refresh token
    await revokeRefreshToken(refreshToken);

    // Get current user data
    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
    });

    if (!user || !user.isActive) {
        throw createError('User not found or inactive', 401);
    }

    // Generate new token pair
    const newPayload: JwtPayload = {
        userId: user.id,
        email: user.email,
        username: user.username,
    };
    const tokens = await generateTokenPair(newPayload);

    return tokens;
}

/**
 * Logout user - revoke refresh token
 */
export async function logoutUser(refreshToken: string): Promise<void> {
    await revokeRefreshToken(refreshToken);
}

/**
 * Logout from all devices - revoke all refresh tokens
 */
export async function logoutAllDevices(userId: string): Promise<void> {
    await revokeAllUserTokens(userId);
}

/**
 * Get current user profile
 */
export async function getCurrentUser(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            platformLinks: true,
            githubStats: true,
        },
    });

    if (!user) {
        throw createError('User not found', 404);
    }

    return sanitizeUser(user);
}

/**
 * Change password
 */
export async function changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
): Promise<void> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!user) {
        throw createError('User not found', 404);
    }

    // Verify current password
    const isValid = await comparePassword(currentPassword, user.passwordHash);
    if (!isValid) {
        throw createError('Current password is incorrect', 401);
    }

    // Validate new password
    const validation = validatePasswordStrength(newPassword);
    if (!validation.valid) {
        throw createError(validation.errors.join('. '), 400);
    }

    // Hash new password
    const newHash = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash },
    });

    // Revoke all tokens for security
    await revokeAllUserTokens(userId);
}
