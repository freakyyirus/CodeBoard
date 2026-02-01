// Configuration Module - Centralized Environment Variables

import dotenv from 'dotenv';
dotenv.config();

interface Config {
    server: {
        port: number;
        nodeEnv: string;
        frontendUrl: string;
    };
    database: {
        url: string;
    };
    jwt: {
        secret: string;
        refreshSecret: string;
        expiresIn: string;
        refreshExpiresIn: string;
    };
    scoring: {
        cronEnabled: boolean;
        cronSchedule: string;
    };
    ai: {
        enabled: boolean;
        openRouterApiKey: string;
        model: string;
        cacheTtlHours: number;
    };
    github: {
        clientId: string;
        clientSecret: string;
    };
}

const config: Config = {
    server: {
        port: parseInt(process.env.PORT || '5000', 10),
        nodeEnv: process.env.NODE_ENV || 'development',
        frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    },
    database: {
        url: process.env.DATABASE_URL || '',
    },
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-me',
        refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-me',
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    scoring: {
        cronEnabled: process.env.SCORING_CRON_ENABLED === 'true',
        cronSchedule: process.env.SCORING_CRON_SCHEDULE || '0 0 * * *',
    },
    ai: {
        enabled: process.env.AI_ENABLED !== 'false', // Enabled by default
        openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
        model: process.env.AI_MODEL || 'google/gemini-2.0-flash-001',
        cacheTtlHours: parseInt(process.env.AI_CACHE_TTL_HOURS || '24', 10),
    },
    github: {
        clientId: process.env.GITHUB_CLIENT_ID || '',
        clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    },
};

// Validation
if (!config.database.url) {
    console.warn('⚠️ DATABASE_URL not set');
}

if (config.jwt.secret === 'default-secret-change-me') {
    console.warn('⚠️ Using default JWT secret - change in production');
}

if (!config.ai.openRouterApiKey) {
    console.warn('⚠️ OPENROUTER_API_KEY not set - AI features will be disabled');
}

export default config;

