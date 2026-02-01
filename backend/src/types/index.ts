// Type Definitions for CodeBoard

import { User, ExperienceLevel } from '@prisma/client';

// ============================================
// AUTH TYPES
// ============================================

export interface JwtPayload {
    userId: string;
    email: string;
    username: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface RegisterDTO {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
}

export interface LoginDTO {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: SafeUser;
    tokens: TokenPair;
}

// ============================================
// USER TYPES
// ============================================

export type SafeUser = Omit<User, 'passwordHash'>;

export interface UpdateProfileDTO {
    firstName?: string;
    lastName?: string;
    bio?: string;
    location?: string;
    website?: string;
    avatarUrl?: string;
    currentRole?: string;
    experience?: ExperienceLevel;
    education?: string;
    university?: string;
    graduationYear?: number;
    careerGoals?: string[];
    targetCompanies?: string[];
    availableForHire?: boolean;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    errors?: ValidationError[];
}

export interface ValidationError {
    field: string;
    message: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}

export interface PaginationParams {
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

// ============================================
// SCORING TYPES
// ============================================

export interface ScoreBreakdown {
    category: string;
    score: number;
    maxScore: number;
    factors: ScoreFactor[];
}

export interface ScoreFactor {
    name: string;
    value: number;
    weight: number;
    contribution: number;
    description: string;
}

export interface UserScores {
    skillStrengthScore: number;
    developerReadinessScore: number;
    personalBrandScore: number;
    dailyEngagementScore: number;
    overallProfileScore: number;
    breakdown?: ScoreBreakdown[];
}

// ============================================
// DSA TYPES
// ============================================

export interface CreateDsaProblemDTO {
    title: string;
    platform: 'LEETCODE' | 'CODEFORCES' | 'GEEKSFORGEEKS' | 'HACKERRANK' | 'CODECHEF' | 'OTHER';
    problemUrl?: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    topics: string[];
    status?: 'SOLVED' | 'ATTEMPTED' | 'REVISIT';
    timeTaken?: number;
    attempts?: number;
    notes?: string;
    solvedAt?: Date;
}

export interface DsaAnalytics {
    totalProblems: number;
    byDifficulty: { easy: number; medium: number; hard: number };
    byPlatform: Record<string, number>;
    byTopic: Record<string, number>;
    weeklyTrend: { date: string; count: number }[];
    currentStreak: number;
    longestStreak: number;
}

// ============================================
// PROJECT TYPES
// ============================================

export interface CreateProjectDTO {
    title: string;
    description: string;
    longDescription?: string;
    techStack: string[];
    category: 'WEB_APP' | 'MOBILE_APP' | 'API' | 'CLI_TOOL' | 'LIBRARY' | 'DEVOPS' | 'AI_ML' | 'BLOCKCHAIN' | 'GAME' | 'OTHER';
    complexity?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
    githubUrl?: string;
    liveUrl?: string;
    demoVideoUrl?: string;
    status?: 'IDEA' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED';
    startDate?: Date;
    endDate?: Date;
    hasReadme?: boolean;
    hasTests?: boolean;
    hasCI?: boolean;
    isDeployed?: boolean;
    isFeatured?: boolean;
}

// ============================================
// CONTENT TYPES
// ============================================

export interface CreateContentDTO {
    platform: 'MEDIUM' | 'DEVTO' | 'HASHNODE' | 'TWITTER' | 'LINKEDIN' | 'YOUTUBE' | 'OTHER';
    title: string;
    contentUrl: string;
    description?: string;
    category: 'DSA' | 'DEVELOPMENT' | 'CAREER' | 'LEARNING' | 'TUTORIAL' | 'OPINION' | 'OTHER';
    tags: string[];
    likes?: number;
    comments?: number;
    shares?: number;
    views?: number;
    publishedAt: Date;
    isFeatured?: boolean;
}

// ============================================
// DAILY TASK TYPES
// ============================================

export interface CreateDailyTaskDTO {
    date: Date;
    boardType: 'DSA' | 'DEVELOPMENT';
    title: string;
    description?: string;
    linkedPlatform?: string;
    linkedUrl?: string;
    points?: number;
}

// ============================================
// EXPRESS AUGMENTATION
// ============================================

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}

// ============================================
// AI TYPES
// ============================================

export type SummaryType = 'GROWTH_NARRATIVE' | 'RECRUITER_SUMMARY' | 'SKILL_ANALYSIS';

export interface AiSummaryDTO {
    summaryType: SummaryType;
    forceRefresh?: boolean;
}

export interface AiSummaryResponse {
    id: string;
    summaryType: SummaryType;
    content: string;
    promptVersion: string;
    modelUsed: string;
    confidence?: number;
    dataPointsUsed?: string[];
    generatedAt: Date;
    expiresAt: Date;
    isCached: boolean;
}

export interface GrowthNarrativeData {
    githubStats: {
        totalContributions: number;
        publicRepos: number;
        longestStreak: number;
        topLanguages: Record<string, number>;
    } | null;
    dsaStats: {
        totalProblems: number;
        byDifficulty: { easy: number; medium: number; hard: number };
        topPlatforms: string[];
        currentStreak: number;
    };
    projectStats: {
        totalProjects: number;
        completedProjects: number;
        topTechStack: string[];
        hasDeployedProjects: boolean;
    };
    contentStats: {
        totalPosts: number;
        topPlatforms: string[];
        totalEngagement: number;
    };
    timeSpan: {
        firstActivity: Date | null;
        lastActivity: Date | null;
    };
}

// ============================================
// PROFILE ANALYTICS TYPES
// ============================================

export interface ProfileViewDTO {
    source?: string;
    duration?: number;
    sectionsViewed?: string[];
}

export interface ProjectClickDTO {
    clickType: 'GITHUB_LINK' | 'LIVE_DEMO' | 'VIDEO_DEMO';
    referrer?: string;
}

export interface ProfileAnalytics {
    totalViews: number;
    uniqueViews: number;
    viewsByPeriod: { date: string; count: number }[];
    topSources: { source: string; count: number }[];
    projectClicks: { projectId: string; projectTitle: string; clicks: number }[];
    peakViewingHours: { hour: number; count: number }[];
    averageViewDuration: number;
    topSectionsViewed: { section: string; count: number }[];
}

// ============================================
// RECRUITER MODE TYPES
// ============================================

export interface RecruiterModeSettingsDTO {
    isEnabled?: boolean;
    showAiSummary?: boolean;
    showBestProjects?: boolean;
    showDsaSnapshot?: boolean;
    showDevSnapshot?: boolean;
    showContactCta?: boolean;
    contactEmail?: string;
    calendlyUrl?: string;
    linkedInUrl?: string;
    hideRawStats?: boolean;
    hideStreaks?: boolean;
}

export interface RecruiterModeSettings {
    id: string;
    userId: string;
    isEnabled: boolean;
    showAiSummary: boolean;
    showBestProjects: boolean;
    showDsaSnapshot: boolean;
    showDevSnapshot: boolean;
    showContactCta: boolean;
    contactEmail?: string;
    calendlyUrl?: string;
    linkedInUrl?: string;
    hideRawStats: boolean;
    hideStreaks: boolean;
}

export interface PublicProfile {
    user: {
        id: string;
        username: string;
        firstName: string;
        lastName: string;
        avatarUrl?: string;
        bio?: string;
        location?: string;
        website?: string;
        currentRole?: string;
        availableForHire: boolean;
    };
    isRecruiterMode: boolean;
    aiSummary?: string;
    featuredProjects: Array<{
        id: string;
        title: string;
        description: string;
        techStack: string[];
        githubUrl?: string;
        liveUrl?: string;
        complexity: string;
    }>;
    dsaSnapshot?: {
        totalProblems: number;
        byDifficulty: { easy: number; medium: number; hard: number };
        currentStreak: number;
        topPlatforms: string[];
    };
    devSnapshot?: {
        totalProjects: number;
        topTechStack: string[];
        totalContributions: number;
        topLanguages: string[];
    };
    contact?: {
        email?: string;
        calendlyUrl?: string;
        linkedInUrl?: string;
    };
    // Only shown when NOT in recruiter mode
    fullStats?: {
        githubStats: unknown;
        dsaStats: unknown;
        contentStats: unknown;
        scores: {
            skillStrength: number;
            developerReadiness: number;
            personalBrand: number;
            dailyEngagement: number;
            overall: number;
        };
    };
}

// ============================================
// PLATFORM SYNC TYPES
// ============================================

export type SyncStatus = 'PENDING' | 'IN_PROGRESS' | 'SUCCESS' | 'PARTIAL' | 'FAILED';
export type SyncType = 'MANUAL' | 'SCHEDULED' | 'ON_LOGIN';
export type PlatformType = 'LEETCODE' | 'CODEFORCES' | 'GEEKSFORGEEKS' | 'GITHUB' | 'LINKEDIN' | 'MEDIUM' | 'DEVTO' | 'HASHNODE' | 'TWITTER';

export interface PlatformSyncDTO {
    platform: PlatformType;
    username?: string;
}

export interface PlatformSyncResult {
    id: string;
    platform: PlatformType;
    syncStatus: SyncStatus;
    syncType: SyncType;
    itemsSynced: number;
    errorMessage?: string;
    startedAt: Date;
    completedAt?: Date;
}

export interface PlatformSyncStatusResponse {
    platform: PlatformType;
    isLinked: boolean;
    username?: string;
    lastSynced?: Date;
    latestSync?: PlatformSyncResult;
}

export { };

