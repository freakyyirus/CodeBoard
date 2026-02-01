# 📋 CODEBOARD DEVELOPMENT TODO LIST

> **Project:** CodeBoard - Developer Identity & Growth Platform  
> **Last Updated:** January 29, 2026  
> **Status:** Phase 2 In Progress

---

## 🎯 PROJECT PHASES OVERVIEW

| Phase | Name | Priority | Status |
|-------|------|----------|--------|
| 1 | Core Backend Infrastructure | HIGH | ✅ Complete |
| 2 | AI & Analytics Features | HIGH | 🔄 In Progress |
| 3 | Verified Skill Signals | HIGH | ⏳ Pending |
| 4 | Learning Velocity Engine | HIGH | ⏳ Pending |
| 5 | Career Intent Mode | MEDIUM | ⏳ Pending |
| 6 | Collab & Referral System | MEDIUM | ⏳ Pending |
| 7 | Timeline Export | MEDIUM | ⏳ Pending |
| 8 | CodeBoard Studio (AI IDE) | LOW | ⏳ Pending |
| 9 | Frontend Development | HIGH | 🔄 In Progress |
| 10 | Deployment & Polish | HIGH | ⏳ Pending |

---

## ✅ PHASE 1: CORE BACKEND INFRASTRUCTURE [COMPLETE]

### 1.1 Database Setup
- [x] Setup PostgreSQL with Prisma ORM
- [x] Create User model with profile fields
- [x] Create PlatformLink model for connected accounts
- [x] Create DsaProblem model for coding challenges
- [x] Create Project model for portfolio projects
- [x] Create GithubStats model for GitHub data
- [x] Create SocialContent model for articles/posts
- [x] Create DailyTask & ActivityLog models
- [x] Create ScoreHistory model for gamification
- [x] Add scoring configuration

### 1.2 Authentication
- [x] JWT-based authentication
- [x] Refresh token rotation
- [x] Password hashing with bcrypt
- [x] Protected routes middleware

### 1.3 Core API Routes
- [x] Auth routes (register, login, refresh, logout)
- [x] User routes (profile, update)
- [x] DSA routes (problems CRUD)
- [x] Project routes (CRUD, featuring)
- [x] Content routes (social posts)
- [x] Daily tasks routes
- [x] Analytics routes

---

## 🔄 PHASE 2: AI & ANALYTICS FEATURES [IN PROGRESS]

### 2.1 Database Schema Updates
- [x] Add AiSummary model
- [x] Add ProfileView model
- [x] Add ProjectClick model
- [x] Add RecruiterModeSettings model
- [x] Add PlatformSyncLog model
- [ ] Run Prisma migration

### 2.2 AI Service Implementation
- [x] Create ai.service.ts
- [x] OpenRouter API integration
- [x] Growth narrative generation
- [x] Recruiter summary generation
- [x] Skill analysis generation
- [x] Caching with TTL
- [x] Fallback handling
- [ ] Test AI endpoints

### 2.3 Profile Analytics
- [x] Create profile.service.ts
- [x] View tracking with fingerprinting
- [x] Source attribution (LinkedIn, Twitter, etc.)
- [x] Project click tracking
- [x] Peak hours analysis
- [x] Unique visitor counting
- [ ] Test analytics endpoints

### 2.4 Recruiter Mode
- [x] Create recruiter.service.ts
- [x] Public profile endpoint
- [x] Recruiter mode toggle
- [x] Settings management
- [x] Shareable URL generation
- [ ] Test recruiter mode

### 2.5 Platform Sync
- [x] Create sync.service.ts
- [x] Sync status tracking
- [x] Sync history
- [x] Cancel sync functionality
- [ ] Implement GitHub sync adapter
- [ ] Implement LeetCode sync adapter
- [ ] Implement Codeforces sync adapter

### 2.6 Routes & Controllers
- [x] AI routes & controller
- [x] Profile routes & controller
- [x] Recruiter routes & controller
- [x] Platforms routes & controller
- [x] Update routes index

---

## ⏳ PHASE 3: VERIFIED SKILL SIGNALS (TRUST LAYER)

> **Goal:** Add verification badges that recruiters trust immediately

### 3.1 Database Updates
- [ ] Add VerificationBadge model
- [ ] Add ProjectVerification model
- [ ] Add DsaProfileVerification model
- [ ] Add fields: lastMaintained, buildStatus, hasLivePreview

### 3.2 GitHub Verification
- [ ] Create github-verification.service.ts
- [ ] GitHub OAuth implementation
- [ ] Verify repo ownership
- [ ] Check CI/CD status (GitHub Actions)
- [ ] "Build Success" badge logic
- [ ] "Actively Maintained" indicator (30/60 days)

### 3.3 Live Project Verification
- [ ] Create deployment-checker.service.ts
- [ ] Vercel deployment detection
- [ ] Netlify deployment detection
- [ ] Custom domain verification
- [ ] Live preview screenshot generator

### 3.4 DSA Profile Verification
- [ ] Create dsa-verification.service.ts
- [ ] LeetCode username verification
- [ ] Codeforces handle verification
- [ ] CodeChef username verification
- [ ] Cross-platform score validation

### 3.5 API Endpoints
- [ ] POST /api/verify/github
- [ ] POST /api/verify/project/:id
- [ ] POST /api/verify/dsa/:platform
- [ ] GET /api/verify/status
- [ ] GET /api/badges/:username

---

## ⏳ PHASE 4: LEARNING VELOCITY ENGINE

> **Goal:** Show GROWTH SPEED, not just raw stats

### 4.1 Database Updates
- [ ] Add LearningVelocity model
- [ ] Add SkillTimeline model
- [ ] Add MilestoneEvent model
- [ ] Add VelocitySnapshot model (weekly/monthly)

### 4.2 Velocity Calculation Service
- [ ] Create velocity.service.ts
- [ ] DSA velocity (problems/month)
- [ ] GitHub velocity (commits/contributions per week)
- [ ] Skill adoption timeline tracking
- [ ] Trend analysis (accelerating/steady/slowing)

### 4.3 Milestone Detection
- [ ] First problem solved → 100th problem
- [ ] First PR → Merged PR → Starred Repo
- [ ] Skill progressions (React → Next.js → DB)
- [ ] Streak milestones (7, 30, 100 days)
- [ ] Difficulty progression (Easy → Medium → Hard)

### 4.4 API Endpoints
- [ ] GET /api/velocity/score
- [ ] GET /api/velocity/timeline
- [ ] GET /api/velocity/milestones
- [ ] GET /api/velocity/comparison (percentile)

### 4.5 AI Integration
- [ ] Update AI prompts with velocity data
- [ ] "Growth Story" narrative generation
- [ ] Velocity-based recruiter insights

---

## ⏳ PHASE 5: CAREER INTENT MODE

> **Goal:** Personalize experience based on career goals

### 5.1 Database Updates
- [ ] Add CareerIntent enum (INTERNSHIP, FULL_TIME, FREELANCE, HACKATHON)
- [ ] Add CareerSettings model
- [ ] Add TargetRole field
- [ ] Add PreferredIndustry field

### 5.2 Career Intent Service
- [ ] Create career-intent.service.ts
- [ ] Intent-based project reordering
- [ ] Skills emphasis based on role
- [ ] Recommended improvements

### 5.3 AI Adaptation
- [ ] Update AI prompts based on intent
- [ ] Role-specific recruiter summary
- [ ] Industry-tailored narratives
- [ ] Experience level matching

### 5.4 Layout Adaptation
- [ ] Internship mode: emphasize learning, projects
- [ ] Full-time mode: emphasize experience, impact
- [ ] Freelance mode: emphasize versatility, client work
- [ ] Hackathon mode: emphasize speed, innovation

### 5.5 API Endpoints
- [ ] GET /api/career/intent
- [ ] PUT /api/career/intent
- [ ] GET /api/career/recommendations
- [ ] GET /api/career/layout-config

---

## ⏳ PHASE 6: COLLAB & REFERRAL SYSTEM

> **Goal:** Lightweight social proof from teammates

### 6.1 Database Updates
- [ ] Add Endorsement model
- [ ] Add Collaboration model
- [ ] Add HackathonTeam model
- [ ] Add OpenSourceContribution model

### 6.2 Collaboration Service
- [ ] Create collaboration.service.ts
- [ ] GitHub collaborator detection
- [ ] Endorsement request/approve flow
- [ ] Hackathon teammate linking
- [ ] Open-source contribution tracking

### 6.3 Verification
- [ ] GitHub-linked endorsements only
- [ ] Rate limiting (prevent spam)
- [ ] Visibility controls
- [ ] Mutual endorsement detection

### 6.4 API Endpoints
- [ ] POST /api/collab/endorse/:userId
- [ ] GET /api/collab/endorsements
- [ ] POST /api/collab/hackathon/link
- [ ] GET /api/collab/teammates
- [ ] DELETE /api/collab/endorsement/:id

---

## ⏳ PHASE 7: TIMELINE EXPORT

> **Goal:** Shareable "My Dev Journey" for LinkedIn & resumes

### 7.1 Export Service
- [ ] Create timeline-export.service.ts
- [ ] PDF generation (puppeteer/playwright)
- [ ] Image generation (canvas/sharp)
- [ ] Shareable link generation
- [ ] Custom date range selection

### 7.2 Template System
- [ ] Timeline template design
- [ ] Stats summary template
- [ ] Skills progression template
- [ ] Achievement highlights template

### 7.3 Customization Options
- [ ] Theme selection (dark/light)
- [ ] Data inclusion toggles
- [ ] Custom title/subtitle
- [ ] Branding options

### 7.4 API Endpoints
- [ ] POST /api/export/pdf
- [ ] POST /api/export/image
- [ ] GET /api/export/shareable-link
- [ ] GET /api/export/templates

---

## ⏳ PHASE 8: CODEBOARD STUDIO (AI IDE)

> **Goal:** Unified AI coding + DSA workspace

### 8.1 Monaco Editor Integration
- [ ] Setup Monaco Editor (web)
- [ ] Language support: JS, TS, Python, C++
- [ ] Syntax highlighting
- [ ] IntelliSense autocomplete
- [ ] Theme customization

### 8.2 Code Execution Sandbox
- [ ] Create sandbox.service.ts
- [ ] Node.js execution (JavaScript/TypeScript)
- [ ] Python execution (pyodide)
- [ ] C++ execution (via WASM/remote)
- [ ] Output capture & display
- [ ] Error handling & display
- [ ] Timeout protection

### 8.3 DSA Problem Workspace
- [ ] Problem statement viewer
- [ ] Test cases display
- [ ] Custom test input
- [ ] Run against test cases
- [ ] Time/space complexity display
- [ ] Redirect to official platform for submission

### 8.4 AI Copilot
- [ ] Create studio-ai.service.ts
- [ ] Context from user's history
- [ ] Hint mode (stepwise hints)
- [ ] Explain approach mode
- [ ] Optimize solution mode
- [ ] Code review mode
- [ ] No full solutions by default

### 8.5 Activity Sync
- [ ] Track time spent coding
- [ ] Track problems attempted
- [ ] Track skills practiced
- [ ] Sync to main CodeBoard profile
- [ ] Update learning streaks

### 8.6 API Endpoints
- [ ] POST /api/studio/execute
- [ ] POST /api/studio/ai/hint
- [ ] POST /api/studio/ai/explain
- [ ] POST /api/studio/ai/optimize
- [ ] GET /api/studio/problems
- [ ] POST /api/studio/activity/sync

---

## ⏳ PHASE 9: FRONTEND DEVELOPMENT

### 9.1 Project Setup
- [x] Initialize Next.js 14 with App Router
- [x] Setup TypeScript
- [x] Configure Tailwind CSS
- [x] Setup component library (custom)
- [x] Configure API client (axios/fetch)
- [x] Setup state management (Zustand)

### 9.2 Authentication Pages
- [x] Login page
- [x] Register page
- [ ] Forgot password page
- [ ] Email verification page

### 9.3 Dashboard
- [x] Dashboard layout
- [x] Overview stats cards
- [x] Activity heatmap
- [x] Quick actions
- [x] Streak display
- [x] Score breakdown

### 9.4 Profile Pages
- [ ] Profile settings page
- [ ] Platform connections page
- [ ] Career intent settings
- [ ] Recruiter mode settings

### 9.5 Public Profile
- [x] Public profile page (/u/:username)
- [x] Recruiter mode view (Partial)
- [x] Shareable profile component
- [x] AI summary display
- [x] Featured projects
- [x] DSA snapshot
- [x] Dev snapshot

### 9.6 Project Management
- [x] Projects list page
- [x] Add/Edit project modal
- [ ] Project detail page
- [x] Featured projects reorder

### 9.7 DSA Tracking
- [x] DSA dashboard
- [x] Problem log
- [x] Platform stats
- [ ] Difficulty breakdown
- [ ] Topic analysis

### 9.8 Analytics Dashboard
- [ ] Profile views chart
- [ ] Traffic sources
- [ ] Project clicks
- [ ] Peak hours
- [ ] Growth trends

### 9.9 CodeBoard Studio (AI IDE)
- [ ] Studio layout
- [ ] Monaco editor integration
- [ ] Problem workspace
- [ ] AI copilot sidebar
- [ ] Output panel
- [ ] Activity tracking

### 9.10 Export & Sharing
- [ ] Timeline export page
- [ ] Preview modal
- [ ] Download options
- [ ] Share modal

---

## ⏳ PHASE 10: DEPLOYMENT & POLISH

### 10.1 Backend Deployment
- [ ] Setup Railway/Render for backend
- [ ] Configure PostgreSQL cloud database
- [ ] Setup environment variables
- [ ] Configure CORS for production
- [ ] Setup rate limiting
- [ ] Enable logging (better-stack/logflare)

### 10.2 Frontend Deployment
- [ ] Deploy to Vercel
- [ ] Configure custom domain
- [ ] Setup environment variables
- [ ] Configure redirects
- [ ] Enable analytics (Vercel Analytics)

### 10.3 Security Hardening
- [ ] Rate limiting on all endpoints
- [ ] Input validation (Zod)
- [ ] SQL injection prevention (Prisma handles)
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Security headers (helmet)

### 10.4 Performance Optimization
- [ ] Database query optimization
- [ ] API response caching (Redis)
- [ ] Image optimization (CDN)
- [ ] Code splitting (Next.js)
- [ ] Lazy loading components

### 10.5 Testing
- [ ] Unit tests (Jest/Vitest)
- [ ] Integration tests (API)
- [ ] E2E tests (Playwright)
- [ ] Load testing

### 10.6 Documentation
- [x] API documentation (Phase 2 README)
- [ ] User documentation
- [ ] Developer setup guide
- [ ] API reference (OpenAPI/Swagger)

### 10.7 Final Polish
- [ ] Error handling review
- [ ] Loading states
- [ ] Empty states
- [ ] 404/500 pages
- [ ] Mobile responsiveness
- [ ] Accessibility audit
- [ ] SEO optimization

---

## 📊 PROGRESS TRACKER

```
Phase 1:  ████████████████████ 100%
Phase 2:  ████████████░░░░░░░░  60%
Phase 3:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 4:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 5:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 6:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 7:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 8:  ░░░░░░░░░░░░░░░░░░░░   0%
Phase 9:  ██████████████████░░  90%
Phase 10: ░░░░░░░░░░░░░░░░░░░░   0%

OVERALL:  ████████░░░░░░░░░░░░  40%
```

---

## 🚨 IMMEDIATE NEXT STEPS

1. **Fix Prisma 7 Migration Issue** (Backend Critical)
2. **Connect Frontend to Backend** (API Integration)
3. **Implement Recruiter View Toggle**
4. **Test full auth flow** (register → login → dashboard)
5. **Implement CodeBoard Studio** (Monaco Editor)

---

## 📝 NOTES

- Focus on judge-impressing features: Velocity Score, Verified Signals
- Keep CodeBoard Studio as Phase 8 (after MVP)
- AI integration is the key differentiator
- Recruiter mode is the monetization hook
- "CodeBoard is where developers don't just showcase growth — they actively create it."
