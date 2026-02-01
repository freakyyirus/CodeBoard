// JWT Utility Functions

import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import config from '../config';
import prisma from '../config/database';
import { JwtPayload, TokenPair } from '../types';

/**
 * Generate JWT access token
 */
export function generateAccessToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
        expiresIn: config.jwt.expiresIn,
    });
}

/**
 * Generate JWT refresh token
 */
export function generateRefreshToken(payload: JwtPayload): string {
    return jwt.sign(payload, config.jwt.refreshSecret, {
        expiresIn: config.jwt.refreshExpiresIn,
    });
}

/**
 * Generate both access and refresh tokens
 */
export async function generateTokenPair(payload: JwtPayload): Promise<TokenPair> {
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Calculate expiry (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Store refresh token in database
    await prisma.refreshToken.create({
        data: {
            id: uuidv4(),
            token: refreshToken,
            userId: payload.userId,
            expiresAt,
        },
    });

    return { accessToken, refreshToken };
}

/**
 * Verify access token
 */
export function verifyAccessToken(token: string): JwtPayload | null {
    try {
        return jwt.verify(token, config.jwt.secret) as JwtPayload;
    } catch {
        return null;
    }
}

/**
 * Verify refresh token
 */
export function verifyRefreshToken(token: string): JwtPayload | null {
    try {
        return jwt.verify(token, config.jwt.refreshSecret) as JwtPayload;
    } catch {
        return null;
    }
}

/**
 * Revoke refresh token
 */
export async function revokeRefreshToken(token: string): Promise<void> {
    await prisma.refreshToken.deleteMany({
        where: { token },
    });
}

/**
 * Revoke all refresh tokens for a user
 */
export async function revokeAllUserTokens(userId: string): Promise<void> {
    await prisma.refreshToken.deleteMany({
        where: { userId },
    });
}

/**
 * Check if refresh token exists and is valid
 */
export async function isRefreshTokenValid(token: string): Promise<boolean> {
    const storedToken = await prisma.refreshToken.findUnique({
        where: { token },
    });

    if (!storedToken) return false;
    if (storedToken.expiresAt < new Date()) {
        await prisma.refreshToken.delete({ where: { token } });
        return false;
    }

    return true;
}

/**
 * Clean up expired refresh tokens (for cron job)
 */
export async function cleanupExpiredTokens(): Promise<number> {
    const result = await prisma.refreshToken.deleteMany({
        where: {
            expiresAt: { lt: new Date() },
        },
    });
    return result.count;
}
