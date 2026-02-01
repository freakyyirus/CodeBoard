// Scoring Engine - Deterministic & Explainable Analytics
// This is the core analytics brain of CodeBoard

import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { ScoreBreakdown, ScoreFactor, UserScores } from '../types';

// ============================================
// SCORING CONFIGURATION
// ============================================

const SCORING_WEIGHTS = {
    // Skill Strength Score (40% of overall)
    skillStrength: {
        weight: 0.40,
        factors: {
            totalProblems: { weight: 0.30, maxValue: 500 },
            difficultyBalance: { weight: 0.25, ideal: { easy: 0.3, medium: 0.5, hard: 0.2 } },
            topicCoverage: { weight: 0.25, maxTopics: 15 },
            consistency: { weight: 0.20, streakBonus: 0.5 },
        },
    },

    // Developer Readiness Score (30% of overall)
    developerReadiness: {
        weight: 0.30,
        factors: {
            projectCount: { weight: 0.20, maxValue: 10 },
            projectComplexity: { weight: 0.25, maxAvg: 100 },
            techStackDiversity: { weight: 0.20, maxValue: 15 },
            bestPractices: { weight: 0.20, components: ['readme', 'tests', 'ci', 'deployed'] },
            fundamentals: { weight: 0.15, categories: ['DBMS', 'OS', 'CN', 'OOPS', 'SYSTEM_DESIGN'] },
        },
    },

    // Personal Brand Score (15% of overall)
    personalBrand: {
        weight: 0.15,
        factors: {
            contentCount: { weight: 0.30, maxValue: 50 },
            platformDiversity: { weight: 0.25, maxPlatforms: 5 },
            engagement: { weight: 0.25, likeWeight: 1, commentWeight: 3, shareWeight: 5 },
            categoryBalance: { weight: 0.20 },
        },
    },

    // Daily Engagement Score (15% of overall)
    dailyEngagement: {
        weight: 0.15,
        factors: {
            currentStreak: { weight: 0.35, maxValue: 30 },
            taskCompletion: { weight: 0.30, lookbackDays: 7 },
            activityDiversity: { weight: 0.20 },
            consistency: { weight: 0.15, lookbackDays: 30 },
        },
    },
};

// ============================================
// MAIN SCORING FUNCTIONS
// ============================================

/**
 * Calculate all scores for a user
 */
export async function calculateUserScores(userId: string): Promise<UserScores> {
    const [skillScore, devScore, brandScore, engagementScore] = await Promise.all([
        calculateSkillStrengthScore(userId),
        calculateDeveloperReadinessScore(userId),
        calculatePersonalBrandScore(userId),
        calculateDailyEngagementScore(userId),
    ]);

    // Calculate overall weighted score
    const overallScore = Math.round(
        skillScore.score * SCORING_WEIGHTS.skillStrength.weight +
        devScore.score * SCORING_WEIGHTS.developerReadiness.weight +
        brandScore.score * SCORING_WEIGHTS.personalBrand.weight +
        engagementScore.score * SCORING_WEIGHTS.dailyEngagement.weight
    );

    return {
        skillStrengthScore: skillScore.score,
        developerReadinessScore: devScore.score,
        personalBrandScore: brandScore.score,
        dailyEngagementScore: engagementScore.score,
        overallProfileScore: overallScore,
        breakdown: [
            skillScore.breakdown,
            devScore.breakdown,
            brandScore.breakdown,
            engagementScore.breakdown,
        ],
    };
}

/**
 * Update user scores in database
 */
export async function updateUserScores(userId: string): Promise<UserScores> {
    const scores = await calculateUserScores(userId);

    // Update user record
    await prisma.user.update({
        where: { id: userId },
        data: {
            skillStrengthScore: scores.skillStrengthScore,
            developerReadinessScore: scores.developerReadinessScore,
            personalBrandScore: scores.personalBrandScore,
            dailyEngagementScore: scores.dailyEngagementScore,
            overallProfileScore: scores.overallProfileScore,
        },
    });

    // Record score history
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await prisma.scoreHistory.upsert({
        where: {
            userId_recordedAt: {
                userId,
                recordedAt: today,
            },
        },
        update: {
            skillStrengthScore: scores.skillStrengthScore,
            developerReadinessScore: scores.developerReadinessScore,
            personalBrandScore: scores.personalBrandScore,
            dailyEngagementScore: scores.dailyEngagementScore,
            overallProfileScore: scores.overallProfileScore,
            scoreBreakdown: scores.breakdown as any,
        },
        create: {
            id: uuidv4(),
            userId,
            recordedAt: today,
            skillStrengthScore: scores.skillStrengthScore,
            developerReadinessScore: scores.developerReadinessScore,
            personalBrandScore: scores.personalBrandScore,
            dailyEngagementScore: scores.dailyEngagementScore,
            overallProfileScore: scores.overallProfileScore,
            scoreBreakdown: scores.breakdown as any,
        },
    });

    return scores;
}

// ============================================
// SKILL STRENGTH SCORE
// ============================================

async function calculateSkillStrengthScore(userId: string): Promise<{ score: number; breakdown: ScoreBreakdown }> {
    const config = SCORING_WEIGHTS.skillStrength.factors;
    const factors: ScoreFactor[] = [];

    // Get problem stats
    const problems = await prisma.dsaProblem.findMany({
        where: { userId },
        select: { difficulty: true, topics: true, solvedAt: true },
    });

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { currentDsaStreak: true },
    });

    const totalProblems = problems.length;

    // Factor 1: Total Problems (0-100)
    const problemScore = Math.min(100, (totalProblems / config.totalProblems.maxValue) * 100);
    factors.push({
        name: 'Total Problems Solved',
        value: totalProblems,
        weight: config.totalProblems.weight,
        contribution: problemScore * config.totalProblems.weight,
        description: `${totalProblems} problems solved (target: ${config.totalProblems.maxValue})`,
    });

    // Factor 2: Difficulty Balance (0-100)
    let difficultyScore = 0;
    if (totalProblems > 0) {
        const easy = problems.filter(p => p.difficulty === 'EASY').length;
        const medium = problems.filter(p => p.difficulty === 'MEDIUM').length;
        const hard = problems.filter(p => p.difficulty === 'HARD').length;

        const actualRatios = {
            easy: easy / totalProblems,
            medium: medium / totalProblems,
            hard: hard / totalProblems
        };
        const ideal = config.difficultyBalance.ideal;

        // Calculate how close to ideal (lower deviation = higher score)
        const deviation = Math.abs(actualRatios.easy - ideal.easy) +
            Math.abs(actualRatios.medium - ideal.medium) +
            Math.abs(actualRatios.hard - ideal.hard);
        difficultyScore = Math.max(0, 100 - (deviation * 100));

        // Bonus for solving hard problems
        difficultyScore += Math.min(20, hard * 2);
        difficultyScore = Math.min(100, difficultyScore);
    }
    factors.push({
        name: 'Difficulty Balance',
        value: difficultyScore,
        weight: config.difficultyBalance.weight,
        contribution: difficultyScore * config.difficultyBalance.weight,
        description: 'Balance of easy/medium/hard problems',
    });

    // Factor 3: Topic Coverage (0-100)
    const uniqueTopics = new Set<string>();
    problems.forEach(p => p.topics.forEach(t => uniqueTopics.add(t)));
    const topicScore = Math.min(100, (uniqueTopics.size / config.topicCoverage.maxTopics) * 100);
    factors.push({
        name: 'Topic Coverage',
        value: uniqueTopics.size,
        weight: config.topicCoverage.weight,
        contribution: topicScore * config.topicCoverage.weight,
        description: `${uniqueTopics.size} topics covered (target: ${config.topicCoverage.maxTopics})`,
    });

    // Factor 4: Consistency/Streak (0-100)
    const streak = user?.currentDsaStreak || 0;
    const streakScore = Math.min(100, streak * 10 + (streak >= 7 ? 20 : 0) + (streak >= 30 ? 20 : 0));
    factors.push({
        name: 'Consistency (Streak)',
        value: streak,
        weight: config.consistency.weight,
        contribution: streakScore * config.consistency.weight,
        description: `${streak} day streak`,
    });

    // Calculate total score
    const totalScore = Math.round(factors.reduce((sum, f) => sum + f.contribution, 0));

    return {
        score: Math.min(100, totalScore),
        breakdown: {
            category: 'Skill Strength',
            score: Math.min(100, totalScore),
            maxScore: 100,
            factors,
        },
    };
}

// ============================================
// DEVELOPER READINESS SCORE
// ============================================

async function calculateDeveloperReadinessScore(userId: string): Promise<{ score: number; breakdown: ScoreBreakdown }> {
    const config = SCORING_WEIGHTS.developerReadiness.factors;
    const factors: ScoreFactor[] = [];

    // Get project data
    const projects = await prisma.project.findMany({
        where: { userId },
    });

    // Get fundamentals
    const fundamentals = await prisma.fundamentalTopic.findMany({
        where: { userId },
    });

    const projectCount = projects.length;

    // Factor 1: Project Count (0-100)
    const countScore = Math.min(100, (projectCount / config.projectCount.maxValue) * 100);
    factors.push({
        name: 'Project Count',
        value: projectCount,
        weight: config.projectCount.weight,
        contribution: countScore * config.projectCount.weight,
        description: `${projectCount} projects (target: ${config.projectCount.maxValue})`,
    });

    // Factor 2: Project Complexity (0-100)
    let complexityScore = 0;
    if (projectCount > 0) {
        const avgComplexity = projects.reduce((sum, p) => sum + p.complexityScore, 0) / projectCount;
        complexityScore = (avgComplexity / config.projectComplexity.maxAvg) * 100;
    }
    factors.push({
        name: 'Average Project Complexity',
        value: complexityScore,
        weight: config.projectComplexity.weight,
        contribution: complexityScore * config.projectComplexity.weight,
        description: 'Weighted complexity of projects',
    });

    // Factor 3: Tech Stack Diversity (0-100)
    const allTech = new Set<string>();
    projects.forEach(p => p.techStack.forEach(t => allTech.add(t.toLowerCase())));
    const diversityScore = Math.min(100, (allTech.size / config.techStackDiversity.maxValue) * 100);
    factors.push({
        name: 'Tech Stack Diversity',
        value: allTech.size,
        weight: config.techStackDiversity.weight,
        contribution: diversityScore * config.techStackDiversity.weight,
        description: `${allTech.size} unique technologies`,
    });

    // Factor 4: Best Practices (0-100)
    let practicesScore = 0;
    if (projectCount > 0) {
        const readmeRatio = projects.filter(p => p.hasReadme).length / projectCount;
        const testRatio = projects.filter(p => p.hasTests).length / projectCount;
        const ciRatio = projects.filter(p => p.hasCI).length / projectCount;
        const deployRatio = projects.filter(p => p.isDeployed).length / projectCount;

        practicesScore = ((readmeRatio + testRatio + ciRatio + deployRatio) / 4) * 100;
    }
    factors.push({
        name: 'Best Practices Adoption',
        value: practicesScore,
        weight: config.bestPractices.weight,
        contribution: practicesScore * config.bestPractices.weight,
        description: 'README, Tests, CI/CD, Deployment',
    });

    // Factor 5: Fundamentals Knowledge (0-100)
    let fundamentalsScore = 0;
    if (fundamentals.length > 0) {
        const avgConfidence = fundamentals.reduce((sum, f) => sum + f.confidenceLevel, 0) / fundamentals.length;
        const categories = new Set(fundamentals.map(f => f.category));
        fundamentalsScore = (avgConfidence * 0.6) + (categories.size / 5 * 100 * 0.4);
    }
    factors.push({
        name: 'CS Fundamentals',
        value: fundamentalsScore,
        weight: config.fundamentals.weight,
        contribution: fundamentalsScore * config.fundamentals.weight,
        description: 'DBMS, OS, CN, OOPs, System Design',
    });

    const totalScore = Math.round(factors.reduce((sum, f) => sum + f.contribution, 0));

    return {
        score: Math.min(100, totalScore),
        breakdown: {
            category: 'Developer Readiness',
            score: Math.min(100, totalScore),
            maxScore: 100,
            factors,
        },
    };
}

// ============================================
// PERSONAL BRAND SCORE
// ============================================

async function calculatePersonalBrandScore(userId: string): Promise<{ score: number; breakdown: ScoreBreakdown }> {
    const config = SCORING_WEIGHTS.personalBrand.factors;
    const factors: ScoreFactor[] = [];

    // Get content data
    const contents = await prisma.socialContent.findMany({
        where: { userId },
    });

    const contentCount = contents.length;

    // Factor 1: Content Count (0-100)
    const countScore = Math.min(100, (contentCount / config.contentCount.maxValue) * 100);
    factors.push({
        name: 'Content Published',
        value: contentCount,
        weight: config.contentCount.weight,
        contribution: countScore * config.contentCount.weight,
        description: `${contentCount} pieces of content`,
    });

    // Factor 2: Platform Diversity (0-100)
    const platforms = new Set(contents.map(c => c.platform));
    const platformScore = Math.min(100, (platforms.size / config.platformDiversity.maxPlatforms) * 100);
    factors.push({
        name: 'Platform Diversity',
        value: platforms.size,
        weight: config.platformDiversity.weight,
        contribution: platformScore * config.platformDiversity.weight,
        description: `Active on ${platforms.size} platforms`,
    });

    // Factor 3: Engagement (0-100)
    let engagementScore = 0;
    if (contentCount > 0) {
        const totalEngagement = contents.reduce((sum, c) => {
            return sum +
                (c.likes * config.engagement.likeWeight) +
                (c.comments * config.engagement.commentWeight) +
                (c.shares * config.engagement.shareWeight);
        }, 0);
        const avgEngagement = totalEngagement / contentCount;
        engagementScore = Math.min(100, avgEngagement);
    }
    factors.push({
        name: 'Engagement',
        value: engagementScore,
        weight: config.engagement.weight,
        contribution: engagementScore * config.engagement.weight,
        description: 'Weighted likes, comments, shares',
    });

    // Factor 4: Category Balance (0-100)
    let categoryScore = 0;
    if (contentCount > 0) {
        const categories = new Set(contents.map(c => c.category));
        categoryScore = Math.min(100, categories.size * 20);
    }
    factors.push({
        name: 'Content Variety',
        value: categoryScore,
        weight: config.categoryBalance.weight,
        contribution: categoryScore * config.categoryBalance.weight,
        description: 'DSA, Development, Career topics',
    });

    const totalScore = Math.round(factors.reduce((sum, f) => sum + f.contribution, 0));

    return {
        score: Math.min(100, totalScore),
        breakdown: {
            category: 'Personal Brand',
            score: Math.min(100, totalScore),
            maxScore: 100,
            factors,
        },
    };
}

// ============================================
// DAILY ENGAGEMENT SCORE
// ============================================

async function calculateDailyEngagementScore(userId: string): Promise<{ score: number; breakdown: ScoreBreakdown }> {
    const config = SCORING_WEIGHTS.dailyEngagement.factors;
    const factors: ScoreFactor[] = [];

    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(now);
    monthAgo.setDate(monthAgo.getDate() - 30);

    // Get user and task data
    const [user, weeklyTasks, monthlyActivity] = await Promise.all([
        prisma.user.findUnique({
            where: { id: userId },
            select: { currentDsaStreak: true, currentDevStreak: true },
        }),
        prisma.dailyTask.findMany({
            where: { userId, date: { gte: weekAgo } },
        }),
        prisma.activityLog.findMany({
            where: { userId, activityDate: { gte: monthAgo } },
        }),
    ]);

    // Factor 1: Current Streak (0-100)
    const combinedStreak = Math.max(user?.currentDsaStreak || 0, user?.currentDevStreak || 0);
    const streakScore = Math.min(100, (combinedStreak / config.currentStreak.maxValue) * 100);
    factors.push({
        name: 'Current Streak',
        value: combinedStreak,
        weight: config.currentStreak.weight,
        contribution: streakScore * config.currentStreak.weight,
        description: `${combinedStreak} day streak`,
    });

    // Factor 2: Weekly Task Completion (0-100)
    let completionScore = 0;
    if (weeklyTasks.length > 0) {
        const completed = weeklyTasks.filter(t => t.isCompleted).length;
        completionScore = (completed / weeklyTasks.length) * 100;
    }
    factors.push({
        name: 'Task Completion (7 days)',
        value: completionScore,
        weight: config.taskCompletion.weight,
        contribution: completionScore * config.taskCompletion.weight,
        description: `${Math.round(completionScore)}% completion rate`,
    });

    // Factor 3: Activity Diversity (0-100)
    const activityTypes = new Set(monthlyActivity.map(a => a.activityType));
    const diversityScore = Math.min(100, activityTypes.size * 15);
    factors.push({
        name: 'Activity Diversity',
        value: activityTypes.size,
        weight: config.activityDiversity.weight,
        contribution: diversityScore * config.activityDiversity.weight,
        description: `${activityTypes.size} activity types`,
    });

    // Factor 4: Monthly Consistency (0-100)
    const uniqueDays = new Set(monthlyActivity.map(a =>
        a.activityDate.toISOString().split('T')[0]
    ));
    const consistencyScore = Math.min(100, (uniqueDays.size / 30) * 100);
    factors.push({
        name: 'Monthly Consistency',
        value: uniqueDays.size,
        weight: config.consistency.weight,
        contribution: consistencyScore * config.consistency.weight,
        description: `Active ${uniqueDays.size}/30 days`,
    });

    const totalScore = Math.round(factors.reduce((sum, f) => sum + f.contribution, 0));

    return {
        score: Math.min(100, totalScore),
        breakdown: {
            category: 'Daily Engagement',
            score: Math.min(100, totalScore),
            maxScore: 100,
            factors,
        },
    };
}

// ============================================
// BATCH SCORING (for cron jobs)
// ============================================

/**
 * Update scores for all active users
 */
export async function updateAllUserScores(): Promise<{ processed: number; errors: number }> {
    const users = await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true },
    });

    let processed = 0;
    let errors = 0;

    for (const user of users) {
        try {
            await updateUserScores(user.id);
            processed++;
        } catch (error) {
            console.error(`Error scoring user ${user.id}:`, error);
            errors++;
        }
    }

    console.log(`Scoring complete: ${processed} processed, ${errors} errors`);
    return { processed, errors };
}

/**
 * Get detailed score explanation for a user
 */
export async function getScoreExplanation(userId: string): Promise<UserScores> {
    return calculateUserScores(userId);
}
