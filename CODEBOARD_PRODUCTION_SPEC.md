# CODEBOARD — PRODUCTION-READY PRODUCT SPEC (FINAL)

> **Version:** 2.0 | **Last Updated:** January 29, 2026  
> **Status:** Production-Ready Specification

---

## 🧠 CORE PRODUCT PHILOSOPHY

> **"CodeBoard does not just show what a developer has built — it shows how consistently they grow, learn, and contribute over time."**

Unlike static portfolios, CodeBoard is a **living timeline** that captures:
- ⚡ **Engineering output** — commits, PRs, repos, and real-world projects
- 🧩 **Problem-solving discipline** — DSA progression across platforms
- 📣 **Knowledge sharing & professional presence** — content & social signal

### What Makes CodeBoard Different from Codolio

| Aspect | Codolio | CodeBoard |
|--------|---------|-----------|
| **GitHub** | Basic repo listing | Historical timeline + milestone markers |
| **DSA** | ❌ None | Full multi-platform tracking & growth |
| **Social/Content** | ❌ None | Blog, Twitter, LinkedIn aggregation |
| **AI Insights** | ❌ None | Growth narrative + recruiter summary |
| **Recruiter Mode** | Raw data | Curated, professional snapshot |
| **Analytics** | ❌ None | Views, clicks, engagement tracking |

---

## 📦 ARCHITECTURE OVERVIEW

### Current Stack (Retained)
Based on existing implementation:

```
Frontend     → Next.js (App Router) + TypeScript + Tailwind + Shadcn UI
Backend      → Node.js + Express + TypeScript
Database     → PostgreSQL + Prisma ORM
Auth         → JWT (AccessToken + RefreshToken)
```

### Enhanced Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CODEBOARD SYSTEM                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │   Frontend   │◄──►│   Backend    │◄──►│   Database   │          │
│  │  (Next.js)   │    │  (Express)   │    │ (PostgreSQL) │          │
│  └──────────────┘    └──────┬───────┘    └──────────────┘          │
│                             │                                        │
│         ┌───────────────────┼───────────────────┐                   │
│         ▼                   ▼                   ▼                   │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │  AI Service  │    │ Platform     │    │ Analytics    │          │
│  │ (OpenRouter) │    │ Sync Engine  │    │   Engine     │          │
│  └──────────────┘    └──────────────┘    └──────────────┘          │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🧩 CORE SECTIONS (MANDATORY)

---

### 1️⃣ DEV HISTORY — Engineering Contributions

#### 🎯 Purpose
Transform raw GitHub activity into a **compelling engineering story** with historical context.

#### 📌 Data Sources
| Platform | Priority | Integration Type |
|----------|----------|------------------|
| GitHub | Primary | OAuth + REST API |
| GitLab | Phase 2 | REST API |

#### 📊 Data Points to Capture

```typescript
interface DevHistoryData {
  // Contribution Metrics
  contributionGraph: ContributionDay[];     // Full year heatmap
  totalCommits: number;
  totalPRs: number;
  totalIssues: number;
  
  // Repository Metrics
  repositoriesCreated: Repository[];
  starsReceived: number;
  forks: number;
  
  // Language Analytics
  languageStats: {
    language: string;
    linesOfCode: number;
    percentage: number;
    recency: Date;                          // Weight recent usage higher
  }[];
  
  // Timeline Milestones
  milestones: {
    type: 'FIRST_REPO' | 'FIRST_STAR' | 'FIRST_PR' | 'STREAK_ACHIEVED';
    date: Date;
    metadata: Record<string, any>;
  }[];
}
```

#### 🎨 UI Components

| Component | Description |
|-----------|-------------|
| **Contribution Heatmap** | Year/month/day view with intensity coding |
| **Hover Tooltips** | Repo name, commit count, PR merged |
| **Milestone Markers** | Visual pins for achievements (first repo, first star, etc.) |
| **Language Radar** | Weighted by LOC + recency |
| **Click-to-External** | Direct links to GitHub repos/commits |

#### ⚙️ Backend Logic

```typescript
// GitHub Sync Service Requirements
interface GitHubSyncConfig {
  refreshStrategy: {
    manual: boolean;           // User-triggered refresh
    autoInterval: 24;          // Hours between auto-refresh
    onLogin: boolean;          // Refresh on user login
  };
  
  caching: {
    type: 'redis' | 'edge';
    ttl: 3600;                 // Seconds
  };
  
  rateLimiting: {
    intelligent: boolean;      // Detect and handle rate limits
    retryBackoff: 'exponential';
  };
  
  fallback: {
    partialRender: boolean;    // Show cached data if API fails
    errorDisplay: 'graceful';  // User-friendly error messages
  };
}
```

---

### 2️⃣ DSA HISTORY — Competitive Programming Growth

> **This is a major differentiator** — Codolio has nothing here.

#### 🎯 Target Users
- Students preparing for placements
- Competitive programmers
- FAANG/MAANG aspirants

#### 📌 Supported Platforms (Phase 1)

| Platform | Integration Method | Rating Available |
|----------|-------------------|------------------|
| LeetCode | API | ✅ |
| CodeChef | API | ✅ |
| Codeforces | API | ✅ |
| HackerRank | Scraping* | ❌ |
| AtCoder | API | ✅ |
| GeeksForGeeks | Scraping* | ❌ |

> *Scraping only when unavoidable — respect `robots.txt`

#### 📊 Data Points

```typescript
interface DsaHistoryData {
  // Aggregate Stats
  totalProblemsSolved: number;
  
  // Difficulty Breakdown
  difficultyStats: {
    easy: number;
    medium: number;
    hard: number;
  };
  
  // Topic Analytics
  topicStrength: {
    topic: string;           // Arrays, Trees, DP, Graphs, etc.
    solved: number;
    accuracy: number;
  }[];
  
  // Platform-Specific
  platformStats: {
    platform: DsaPlatform;
    username: string;
    rating?: number;
    rank?: string;
    contests: number;
    streak: number;
    lastActive: Date;
  }[];
  
  // Timeline
  activityTimeline: {
    date: Date;
    platform: DsaPlatform;
    problemsSolved: number;
    difficulty: Difficulty;
  }[];
}
```

#### 🎨 UI Design

| Component | Description |
|-----------|-------------|
| **Unified Activity Timeline** | Combined view across all platforms |
| **Platform Color Coding** | LeetCode (orange), Codeforces (blue), etc. |
| **Monthly/Yearly Growth Graphs** | Line chart with platform breakdown |
| **Difficulty Heat Distribution** | Stacked area chart |
| **Topic Strength Radar** | Spider chart for topic mastery |
| **Platform Badges** | Clickable icons → redirect to user profile |

#### ⚙️ Backend Architecture

```typescript
// Platform Abstraction Layer
interface PlatformAdapter {
  platform: DsaPlatform;
  
  // Core Methods
  validateUsername(username: string): Promise<boolean>;
  fetchStats(username: string): Promise<PlatformStats>;
  fetchRecentActivity(username: string, days: number): Promise<Activity[]>;
  
  // Error Handling
  handleRateLimit(): Promise<void>;
  handleBlockedAccess(): Promise<FallbackData>;
}

// Background Sync
interface DsaSyncJob {
  frequency: 'every_6_hours';
  priority: 'low';                    // Don't block user operations
  gracefulFallback: boolean;          // Return cached data on failure
}
```

---

### 3️⃣ SOCIAL / KNOWLEDGE SHARING HISTORY

> **Codolio treats devs as code machines, not professionals.** CodeBoard captures the human side.

#### 📌 Supported Platforms

| Platform | Content Type | Integration |
|----------|--------------|-------------|
| LinkedIn | Posts & Articles | OAuth + API |
| X (Twitter) | Tech tweets | API |
| Dev.to | Blog posts | API |
| Medium | Articles | API/RSS |
| Hashnode | Blog posts | API |
| YouTube | Tech videos | API (optional) |
| Custom Blog | Articles | RSS Feed |

#### 📊 Data Captured

```typescript
interface SocialContent {
  id: string;
  platform: ContentPlatform;
  
  // Content Details
  title: string;
  excerpt?: string;
  originalUrl: string;              // Always redirect, never duplicate
  
  // Metadata
  publishedAt: Date;
  category: 'DSA' | 'DEVELOPMENT' | 'CAREER' | 'TUTORIAL' | 'OPINION';
  tags: string[];
  
  // Engagement (if available)
  engagement?: {
    likes: number;
    comments: number;
    shares?: number;
    views?: number;
  };
}
```

#### 🎨 UI Design

| Component | Description |
|-----------|-------------|
| **Feed-Style Layout** | Cards with platform icons |
| **Platform Filters** | Toggle visibility by platform |
| **Chronological Timeline** | Most recent first, with date headers |
| **External Link Indicator** | Clear icon showing "opens in new tab" |
| **Engagement Metrics** | Subtle display of likes/comments |

#### 🔐 Privacy & Compliance Rules

- ❌ **No content duplication** — always redirect to original source
- ✅ **Strict API compliance** — respect rate limits and ToS
- ✅ **User consent** — explicit permission for each platform
- ✅ **GDPR-ready** — deletion removes all cached content

---

## 🧠 AI-POWERED FEATURES (MANDATORY)

---

### 🔹 AI Growth Narrative

**Purpose:** Convert raw activity data into a compelling human story.

#### Input Data
- GitHub contribution patterns & stats
- DSA progression and consistency
- Content publishing activity
- Time-based consistency signals

#### Output Format

```markdown
**Example Output:**
"Over the past 12 months, Yuvraj steadily improved problem-solving consistency 
on LeetCode while shipping four production-ready web applications using 
Next.js and PostgreSQL. His technical writing on Dev.to shows growing 
expertise in system design, with two articles gaining significant traction."
```

#### Constraints
| Rule | Description |
|------|-------------|
| Factual Only | No exaggeration or speculation |
| Recruiter-Safe | Professional language suitable for hiring contexts |
| Explainable | Tied to specific, verifiable data points |
| Growth-Focused | Emphasize improvement trajectory, not raw numbers |

#### Implementation

```typescript
interface AiNarrativeService {
  generateNarrative(userId: string): Promise<{
    narrative: string;
    confidence: number;
    dataPoints: string[];           // What data was used
    generatedAt: Date;
    ttl: number;                    // Cache duration
  }>;
  
  // Prompt versioning for A/B testing
  promptVersion: string;
  
  // Caching
  cacheStrategy: 'user-level';      // One narrative per user
  cacheTtl: 24 * 60 * 60;           // 24 hours
}
```

---

### 🔹 AI Recruiter Summary

**Purpose:** One-paragraph, ATS-friendly, role-aware summary for recruiters.

#### Content Includes
- **Core Skills** — Top technologies and competencies
- **Proven Impact** — Quantifiable achievements
- **Growth Signal** — Consistency and improvement trends
- **Role Alignment** — Fit for specific job categories

#### Example Output

```markdown
"Full-stack developer with demonstrated expertise in React, Node.js, and 
PostgreSQL, having delivered 6 production applications with 40+ GitHub stars 
combined. Solved 450+ DSA problems (60% medium/hard) with a 45-day active 
streak. Consistent technical writer with 12 published articles on Dev.to. 
Strong fit for mid-level product engineering roles."
```

---

## 🎨 UI/UX REQUIREMENTS

---

### Design Principles

| Principle | Description |
|-----------|-------------|
| **Minimal** | Clean, focused, no visual clutter |
| **Recruiter-First** | Key insights visible at a glance |
| **Data-Dense but Readable** | Information-rich without overwhelm |
| **Dark/Light Modes** | Full theme support |
| **WCAG Accessible** | AA compliance minimum |

### Core Components

| Component | Usage |
|-----------|-------|
| **Unified History Timeline** | Combined view of all activities |
| **Activity Heatmaps** | GitHub-style contribution visualization |
| **Skill Radar Chart** | Spider chart for competency areas |
| **Platform Badges** | Recognizable icons with verification status |
| **Micro-Interactions** | Subtle hover effects and transitions |

### Performance Requirements

| Metric | Target |
|--------|--------|
| **First Contentful Paint** | < 1.5s |
| **Largest Contentful Paint** | < 2.5s |
| **Cumulative Layout Shift** | < 0.1 |

#### Implementation

```typescript
// Loading States
const loadingStrategy = {
  skeletons: true,                 // Skeleton loaders for all async data
  lazyLoading: true,               // Images and heavy charts
  edgeRendering: true,             // Where possible (Next.js Edge Runtime)
  progressiveHydration: true,      // Load critical UI first
};
```

---

## 🧱 DATABASE SCHEMA REFINEMENTS

Based on the new requirements, the following additions to the existing schema:

### New Models Required

```prisma
// Add to schema.prisma

// ============================================
// AI SUMMARIES
// ============================================

model AiSummary {
  id              String        @id @default(uuid())
  userId          String
  user            User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  summaryType     SummaryType
  content         String        @db.Text
  
  // Metadata
  promptVersion   String
  modelUsed       String        // e.g., "gpt-4", "gemini-pro"
  confidence      Float?
  dataPointsUsed  Json?         // Array of data sources used
  
  // Caching
  generatedAt     DateTime      @default(now())
  expiresAt       DateTime
  
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  
  @@unique([userId, summaryType])
  @@index([userId])
}

enum SummaryType {
  GROWTH_NARRATIVE
  RECRUITER_SUMMARY
  SKILL_ANALYSIS
}

// ============================================
// PROFILE ANALYTICS
// ============================================

model ProfileView {
  id              String        @id @default(uuid())
  profileUserId   String        // The profile being viewed
  
  // Viewer Info (anonymized)
  viewerFingerprint String?     // Hashed identifier
  source          String?       // "direct" | "linkedin" | "recruiter_mode"
  
  // Metadata
  viewedAt        DateTime      @default(now())
  duration        Int?          // Seconds spent on profile
  sectionsViewed  String[]      // Which sections were viewed
  
  @@index([profileUserId, viewedAt])
}

model ProjectClick {
  id              String        @id @default(uuid())
  projectId       String
  project         Project       @relation(fields: [projectId], references: [id], onDelete: Cascade)
  
  clickType       ClickType
  clickedAt       DateTime      @default(now())
  referrer        String?
  
  @@index([projectId, clickedAt])
}

enum ClickType {
  GITHUB_LINK
  LIVE_DEMO
  VIDEO_DEMO
}

// ============================================
// RECRUITER MODE SETTINGS
// ============================================

model RecruiterModeSettings {
  id              String        @id @default(uuid())
  userId          String        @unique
  user            User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  isEnabled       Boolean       @default(false)
  
  // What to show
  showAiSummary   Boolean       @default(true)
  showBestProjects Boolean      @default(true)
  showDsaSnapshot Boolean       @default(true)
  showDevSnapshot Boolean       @default(true)
  showContactCta  Boolean       @default(true)
  
  // Contact options
  contactEmail    String?
  calendlyUrl     String?
  linkedInUrl     String?
  
  // Hide raw data
  hideRawStats    Boolean       @default(true)
  hideStreaks     Boolean       @default(false)
  
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
}

// ============================================
// PLATFORM SYNC LOGS
// ============================================

model PlatformSyncLog {
  id              String        @id @default(uuid())
  userId          String
  platform        PlatformType
  
  syncStatus      SyncStatus
  syncType        SyncType
  
  itemsSynced     Int           @default(0)
  errorMessage    String?
  
  startedAt       DateTime      @default(now())
  completedAt     DateTime?
  
  @@index([userId, platform])
  @@index([syncStatus])
}

enum SyncStatus {
  PENDING
  IN_PROGRESS
  SUCCESS
  PARTIAL
  FAILED
}

enum SyncType {
  MANUAL
  SCHEDULED
  ON_LOGIN
}
```

### Update Existing Models

```prisma
// Add relation to User model
model User {
  // ... existing fields ...
  
  // New relations
  aiSummaries           AiSummary[]
  recruiterModeSettings RecruiterModeSettings?
  profileViews          ProfileView[]           @relation("ProfileViews")
  platformSyncLogs      PlatformSyncLog[]
}

// Add relation to Project model
model Project {
  // ... existing fields ...
  
  clicks              ProjectClick[]
}
```

---

## 🔐 SECURITY & PRIVACY

| Feature | Implementation |
|---------|----------------|
| **Public/Private Toggle** | Per-section visibility control |
| **OAuth Token Encryption** | AES-256 encryption at rest |
| **Read-Only Access** | Never post/modify on user's behalf |
| **GDPR Deletion** | Complete data removal on request |
| **Rate Limiting** | Protect against scraping |

---

## 📈 ANALYTICS (HIGH-VALUE)

### Profile Analytics Dashboard

| Metric | Description |
|--------|-------------|
| **Profile Views** | Total and unique visitors |
| **Traffic Sources** | Where viewers come from |
| **Project Click Heatmap** | Which projects get attention |
| **Section Engagement** | Time spent per section |
| **Recruiter Mode Usage** | How often the clean view is accessed |

### Implementation

```typescript
interface AnalyticsService {
  trackProfileView(params: {
    profileId: string;
    source?: string;
    duration?: number;
  }): Promise<void>;
  
  trackProjectClick(params: {
    projectId: string;
    clickType: 'github' | 'demo' | 'video';
  }): Promise<void>;
  
  getProfileAnalytics(userId: string, period: 'week' | 'month' | 'year'): Promise<{
    totalViews: number;
    uniqueViews: number;
    topSources: { source: string; count: number }[];
    projectClicks: { projectId: string; clicks: number }[];
    peakTimes: { hour: number; count: number }[];
  }>;
}
```

---

## 🚀 RECRUITER MODE (ONE-CLICK)

### Problem (Codolio)
Recruiters see raw GitHub noise, not meaningful signal.

### Solution (CodeBoard)

When Recruiter Mode is enabled, the profile shows:

| Show | Hide |
|------|------|
| ✅ AI Summary | ❌ Raw contribution counts |
| ✅ Best Projects (curated) | ❌ All repositories |
| ✅ DSA Growth Snapshot | ❌ Individual problem logs |
| ✅ Dev Skills Overview | ❌ Detailed activity feeds |
| ✅ Contact CTA | ❌ Streak counters (optional) |

### UI/UX

```
┌────────────────────────────────────────────┐
│  [Logo]         [View Full Profile Button] │
├────────────────────────────────────────────┤
│                                            │
│  [Large Name & Title]                      │
│  [AI-Generated Summary Paragraph]          │
│                                            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐      │
│  │ Project │ │ Project │ │ Project │      │
│  │   1     │ │   2     │ │   3     │      │
│  └─────────┘ └─────────┘ └─────────┘      │
│                                            │
│  [Skills Overview]  [DSA Snapshot]         │
│                                            │
│  [Contact: Email | LinkedIn | Calendly]    │
│                                            │
└────────────────────────────────────────────┘
```

---

## 🧪 EDGE CASES (MANDATORY HANDLING)

| Edge Case | Handling Strategy |
|-----------|-------------------|
| **Private GitHub repos** | Show counts only, no details |
| **Empty DSA profiles** | Prompt to add platforms, hide section |
| **Inactive users (30+ days)** | "Last active" indicator, cached data |
| **API failures** | Graceful degradation, cached data, user notification |
| **Partial platform linking** | Show available data, prompt for others |
| **Platform downtime** | Retry queue, fallback to last successful sync |
| **Rate limiting** | Intelligent backoff, user notification |
| **Invalid usernames** | Validation before save, error prompt |

---

## 🎯 MVP SCOPE (PHASE 1)

> **DO NOT OVERBUILD. Ship fast, iterate based on feedback.**

### Phase 1 Features (MVP)

| Feature | Priority | Status |
|---------|----------|--------|
| User Auth (JWT) | P0 | ✅ Existing |
| GitHub Import | P0 | 🔄 Enhance |
| Manual DSA Logging | P0 | ✅ Existing |
| Project Portfolio | P0 | ✅ Existing |
| AI Dev Summary | P0 | 🆕 Add |
| Custom Section Order | P1 | 🆕 Add |
| Case-Study Projects | P1 | 🆕 Add |
| Recruiter Mode | P1 | 🆕 Add |
| Shareable Profile Link | P0 | 🆕 Add |

### Phase 2 Features (Post-MVP)

| Feature | Priority |
|---------|----------|
| Multi-platform DSA sync (LeetCode, Codeforces, etc.) | P1 |
| Social/Content aggregation | P2 |
| Profile Analytics | P2 |
| AI Recruiter Summary | P2 |
| GitLab integration | P3 |

---

## 📋 IMPLEMENTATION CHECKLIST

### Backend Tasks

- [ ] Create `AiSummary` model and service
- [ ] Create `ProfileView` and `ProjectClick` analytics models
- [ ] Create `RecruiterModeSettings` model and controller
- [ ] Create `PlatformSyncLog` for tracking sync status
- [ ] Implement background job for scheduled syncs
- [ ] Add OpenRouter integration for AI summaries
- [ ] Create public profile endpoint with recruiter mode flag

### Frontend Tasks

- [ ] Create unified activity timeline component
- [ ] Build recruiter mode toggle and preview
- [ ] Implement shareable profile page
- [ ] Add analytics dashboard
- [ ] Create AI summary display components
- [ ] Build platform sync status indicators

### API Endpoints Needed

```
POST   /api/ai/generate-narrative
POST   /api/ai/generate-recruiter-summary

GET    /api/profile/:username                    (public profile)
GET    /api/profile/:username?recruiter=true     (recruiter mode)

GET    /api/analytics/profile                    (user's own analytics)

PUT    /api/settings/recruiter-mode
GET    /api/settings/recruiter-mode

POST   /api/platforms/:platform/sync             (trigger manual sync)
GET    /api/platforms/:platform/sync-status
```

---

## 🧠 WHY CODEBOARD WINS

> **"Codolio shows what you did. CodeBoard shows why you matter."**

| Aspect | Impact |
|--------|--------|
| **Signal over Noise** | Recruiters see curated highlights, not raw data |
| **Growth Story** | AI-powered narratives explain the journey |
| **Multi-Platform** | DSA + Dev + Content in one place |
| **Professional** | Recruiter mode is interview-ready |
| **Time-Series** | Shows consistency and improvement over time |

---

## 📚 APPENDIX

### A. Color Palette Suggestions

```css
/* Primary */
--primary-50: #eef2ff;
--primary-500: #6366f1;
--primary-900: #312e81;

/* Success */
--success-500: #22c55e;

/* Warning */
--warning-500: #f59e0b;

/* Error */
--error-500: #ef4444;

/* Background (Dark Mode) */
--bg-primary: #0f172a;
--bg-secondary: #1e293b;
--bg-tertiary: #334155;
```

### B. Platform Brand Colors

```css
--leetcode: #ffa116;
--codeforces: #1890ff;
--codechef: #5b4638;
--github: #24292e;
--linkedin: #0077b5;
--medium: #00ab6c;
--devto: #0a0a0a;
--twitter: #1da1f2;
```

---

**End of Production Specification**
