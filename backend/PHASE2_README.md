# CodeBoard API - Phase 2 Implementation

## 📦 New Features Added

### 1. AI Service (`/api/ai`)
AI-powered summary generation using OpenRouter API.

**Endpoints:**
- `POST /api/ai/generate-narrative` - Generate growth narrative
- `POST /api/ai/generate-recruiter-summary` - Generate recruiter summary
- `POST /api/ai/skill-analysis` - Generate skill analysis
- `GET /api/ai/summaries` - Get all cached summaries
- `POST /api/ai/invalidate` - Force regeneration of all summaries

**Features:**
- Caching with configurable TTL
- Fallback for when AI is unavailable
- Prompt versioning for A/B testing
- Multiple summary types: GROWTH_NARRATIVE, RECRUITER_SUMMARY, SKILL_ANALYSIS

---

### 2. Public Profile & Analytics (`/api/profile`)
Public profile viewing and analytics tracking.

**Endpoints:**
- `GET /api/profile/:username` - Get public profile
- `GET /api/profile/:username?recruiter=true` - Get recruiter mode view
- `POST /api/profile/:username/view-complete` - Track view completion
- `POST /api/profile/projects/:projectId/click` - Track project click
- `GET /api/profile/analytics` - Get profile analytics (auth required)
- `GET /api/profile/analytics/quick` - Quick stats for dashboard
- `GET /api/profile/share-url` - Get shareable profile URLs

**Features:**
- Anonymous view tracking with fingerprinting
- Source tracking (LinkedIn, Twitter, direct, etc.)
- Project click analytics
- Peak viewing hours analysis

---

### 3. Recruiter Mode Settings (`/api/settings/recruiter-mode`)
Configure what appears in the recruiter-friendly view.

**Endpoints:**
- `GET /api/settings/recruiter-mode` - Get settings
- `PUT /api/settings/recruiter-mode` - Update settings
- `POST /api/settings/recruiter-mode/toggle` - Toggle on/off
- `POST /api/settings/recruiter-mode/reset` - Reset to defaults

**Configurable Options:**
- Show/hide AI summary
- Show/hide best projects
- Show/hide DSA snapshot
- Show/hide dev snapshot
- Contact information (email, Calendly, LinkedIn)
- Hide raw stats toggle
- Hide streaks toggle

---

### 4. Platform Sync (`/api/platforms`)
Platform synchronization tracking and management.

**Endpoints:**
- `GET /api/platforms/sync-status` - All platform sync statuses
- `POST /api/platforms/sync-all` - Sync all linked platforms
- `POST /api/platforms/:platform/sync` - Trigger platform sync
- `GET /api/platforms/:platform/sync-status` - Platform sync status
- `GET /api/platforms/:platform/sync-history` - Sync history
- `POST /api/platforms/sync/:syncId/cancel` - Cancel sync

**Supported Platforms:**
- GITHUB
- LEETCODE
- CODEFORCES
- GEEKSFORGEEKS
- LINKEDIN
- MEDIUM
- DEVTO
- HASHNODE
- TWITTER

---

## 🗄️ New Database Models

### AiSummary
Stores AI-generated summaries with caching.

### ProfileView
Tracks profile views with anonymized viewer fingerprinting.

### ProjectClick
Tracks clicks on project links (GitHub, live demo, video).

### RecruiterModeSettings
User preferences for recruiter-friendly profile view.

### PlatformSyncLog
Tracks sync operations with status and history.

---

## 🔧 Configuration

New environment variables (add to `.env`):

```bash
# AI Service (OpenRouter)
OPENROUTER_API_KEY="your-openrouter-api-key"
AI_MODEL="google/gemini-2.0-flash-001"
AI_CACHE_TTL_HOURS=24

# GitHub OAuth (Phase 2)
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
```

---

## 📁 New Files

### Services
- `src/services/ai.service.ts` - AI summary generation
- `src/services/profile.service.ts` - Profile analytics
- `src/services/recruiter.service.ts` - Recruiter mode & public profiles
- `src/services/sync.service.ts` - Platform synchronization

### Controllers
- `src/controllers/ai.controller.ts`
- `src/controllers/profile.controller.ts`
- `src/controllers/recruiter.controller.ts`
- `src/controllers/sync.controller.ts`

### Routes
- `src/routes/ai.routes.ts`
- `src/routes/profile.routes.ts`
- `src/routes/recruiter.routes.ts`
- `src/routes/platforms.routes.ts`

---

## 🚀 Next Steps

1. **Run Prisma migration** to create new tables:
   ```bash
   npx prisma migrate dev --name add-phase2-features
   ```

2. **Add OpenRouter API key** to `.env` for AI features

3. **Build the frontend** with:
   - Public profile page (`/u/:username`)
   - Recruiter mode toggle
   - Analytics dashboard
   - AI summary display components

4. **Implement platform adapters** for actual API integrations:
   - GitHub OAuth flow
   - LeetCode API/scraping
   - Codeforces API

---

## 📋 API Version

Updated to **v2.0.0** - Check `/api/health` for endpoint listing.
