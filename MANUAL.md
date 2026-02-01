# 📚 CODEBOARD DEVELOPMENT & DEPLOYMENT MANUAL

> **Complete guide from beginner setup to production deployment**  
> **Last Updated:** January 29, 2026

---

## 📖 TABLE OF CONTENTS

1. [Prerequisites & Tools](#1-prerequisites--tools)
2. [Development Environment Setup](#2-development-environment-setup)
3. [Backend Development](#3-backend-development)
4. [Frontend Development](#4-frontend-development)
5. [Database Management](#5-database-management)
6. [API Testing](#6-api-testing)
7. [AI Integration](#7-ai-integration)
8. [GitHub OAuth Setup](#8-github-oauth-setup)
9. [CodeBoard Studio Setup](#9-codeboard-studio-setup)
10. [Testing](#10-testing)
11. [Production Build](#11-production-build)
12. [Deployment](#12-deployment)
13. [Monitoring & Maintenance](#13-monitoring--maintenance)
14. [Troubleshooting](#14-troubleshooting)

## 🏁 Quick Start (Frontend Only)

Since the backend is currently undergoing maintenance (Prisma migration), you can run the frontend in **preview mode** with mocked data.

1.  **Navigate to Frontend:**
    ```bash
    cd frontend
    ```
2.  **Install Dependencies:**
    ```bash
    npm install
    ```
3.  **Run Development Server:**
    ```bash
    npm run dev
    ```
4.  **Open Browser:**
    Go to [http://localhost:3000](http://localhost:3000)

---

## 1. PREREQUISITES & TOOLS

### 1.1 Required Software

| Software | Version | Download Link |
|----------|---------|---------------|
| Node.js | 18.0+ | https://nodejs.org/ |
| PostgreSQL | 14.0+ | https://www.postgresql.org/download/ |
| Git | Latest | https://git-scm.com/ |
| VS Code | Latest | https://code.visualstudio.com/ |

### 1.2 Recommended VS Code Extensions

```
✓ ESLint
✓ Prettier
✓ Prisma
✓ TypeScript Hero
✓ GitLens
✓ Thunder Client (API testing)
✓ Tailwind CSS IntelliSense
```

### 1.3 Required Accounts

| Service | Purpose | Sign Up |
|---------|---------|---------|
| GitHub | Version control | https://github.com |
| OpenRouter | AI API | https://openrouter.ai |
| Vercel | Frontend hosting | https://vercel.com |
| Railway | Backend hosting | https://railway.app |

### 1.4 Check Your Setup

Open terminal and verify:

```powershell
# Check Node.js
node --version
# Expected: v18.0.0 or higher

# Check npm
npm --version
# Expected: 8.0.0 or higher

# Check Git
git --version
# Expected: git version 2.x.x

# Check PostgreSQL
psql --version
# Expected: psql (PostgreSQL) 14.x or higher
```

---

## 2. DEVELOPMENT ENVIRONMENT SETUP

### 2.1 Clone the Project

```powershell
# Navigate to your projects folder
cd C:\Projects

# Clone the repository
git clone https://github.com/yourusername/codeboard.git

# Navigate to project
cd codeboard
```

### 2.2 Project Structure Overview

```
codeboard/
├── backend/                 # Node.js/Express API
│   ├── prisma/             # Database schema & migrations
│   │   └── schema.prisma   # Main schema file
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── middlewares/    # Express middlewares
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── index.ts        # Entry point
│   ├── .env                # Environment variables
│   ├── .env.example        # Example env file
│   └── package.json        # Dependencies
│
├── frontend/               # Next.js application
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   ├── components/    # React components
│   │   ├── lib/           # Utilities & API client
│   │   └── styles/        # CSS files
│   ├── .env.local         # Environment variables
│   └── package.json       # Dependencies
│
├── README.md              # Project overview
├── TODO.md                # Development todo list
├── MANUAL.md              # This file
└── LICENSE                # MIT License
```

---

## 3. BACKEND DEVELOPMENT

### 3.1 Initial Setup

```powershell
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env
```

### 3.2 Configure Environment Variables

Open `backend/.env` and configure:

```bash
# =================================
# SERVER CONFIGURATION
# =================================
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# =================================
# DATABASE (PostgreSQL)
# =================================
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/codeboard"

# =================================
# JWT AUTHENTICATION
# =================================
# Generate secrets: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET="your-super-long-random-secret-key-here"
JWT_REFRESH_SECRET="another-super-long-random-secret-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# =================================
# AI SERVICE (OpenRouter)
# =================================
OPENROUTER_API_KEY=""  # Add after getting key from openrouter.ai
AI_MODEL="google/gemini-2.0-flash-001"
AI_CACHE_TTL_HOURS=24

# =================================
# GITHUB OAUTH (Optional for now)
# =================================
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# =================================
# SCORING ENGINE
# =================================
SCORING_CRON_ENABLED=false
SCORING_CRON_SCHEDULE="0 0 * * *"
```

### 3.3 Create PostgreSQL Database

**Option A: Using pgAdmin**

1. Open pgAdmin
2. Right-click "Databases" → Create → Database
3. Name: `codeboard`
4. Save

**Option B: Using Command Line**

```powershell
# Open PostgreSQL command line
psql -U postgres

# Create database
CREATE DATABASE codeboard;

# Verify
\l

# Exit
\q
```

### 3.4 Initialize Database Schema

```powershell
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# (Optional) View database in Prisma Studio
npx prisma studio
```

### 3.5 Start Development Server

```powershell
# Start with hot reload
npm run dev

# You should see:
# 🚀 Server running on http://localhost:5000
# 📦 Connected to database
```

### 3.6 Verify Backend is Running

Open browser or Thunder Client:

```
GET http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-01-29T...",
  "service": "codeboard-api",
  "version": "2.0.0"
}
```

---

## 4. FRONTEND DEVELOPMENT

### 4.1 Initialize Next.js Project

```powershell
# Navigate to project root
cd C:\Projects\codeboard

# Create Next.js app (if frontend folder is empty)
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Navigate to frontend
cd frontend

# Install additional dependencies
npm install axios zustand react-hook-form zod @hookform/resolvers lucide-react
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-tabs
npm install class-variance-authority clsx tailwind-merge
npm install recharts date-fns
```

### 4.2 Configure Environment Variables

Create `frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4.3 Setup shadcn/ui Components

```powershell
# Initialize shadcn/ui
npx shadcn-ui@latest init

# When prompted:
# - Style: Default
# - Base color: Slate
# - CSS variables: Yes

# Add common components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add input
npx shadcn-ui@latest add label
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add dropdown-menu
npx shadcn-ui@latest add avatar
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add toast
```

### 4.4 Create API Client

Create `frontend/src/lib/api.ts`:

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 4.5 Start Frontend Development Server

```powershell
npm run dev
```

Open http://localhost:3000

---

## 5. DATABASE MANAGEMENT

### 5.1 Common Prisma Commands

```powershell
# Generate Prisma client (after schema changes)
npx prisma generate

# Create migration
npx prisma migrate dev --name your_migration_name

# Apply migrations in production
npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View database in browser
npx prisma studio

# Format schema file
npx prisma format

# Validate schema
npx prisma validate
```

### 5.2 Adding New Models

1. Edit `backend/prisma/schema.prisma`
2. Add your model:

```prisma
model YourModel {
  id        String   @id @default(uuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  userId    String
  user      User @relation(fields: [userId], references: [id])
  
  @@index([userId])
}
```

3. Run migration:

```powershell
npx prisma migrate dev --name add_your_model
```

### 5.3 Database Backup

```powershell
# Backup
pg_dump -U postgres codeboard > backup.sql

# Restore
psql -U postgres codeboard < backup.sql
```

---

## 6. API TESTING

### 6.1 Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Create new request
3. Set method and URL
4. Add headers if needed
5. Send request

### 6.2 API Testing Workflow

**1. Register a new user:**
```
POST http://localhost:5000/api/auth/register
Body:
{
  "email": "test@example.com",
  "password": "Password123!",
  "firstName": "Test",
  "lastName": "User",
  "username": "testuser"
}
```

**2. Login to get tokens:**
```
POST http://localhost:5000/api/auth/login
Body:
{
  "email": "test@example.com",
  "password": "Password123!"
}
```

**3. Save the accessToken from response**

**4. Use token for protected routes:**
```
GET http://localhost:5000/api/users/profile
Headers:
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### 6.3 Common API Endpoints to Test

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/health` | GET | ❌ | Health check |
| `/api/auth/register` | POST | ❌ | Register |
| `/api/auth/login` | POST | ❌ | Login |
| `/api/users/profile` | GET | ✅ | Get profile |
| `/api/projects` | GET | ✅ | Get projects |
| `/api/dsa/problems` | GET | ✅ | Get DSA problems |
| `/api/ai/summaries` | GET | ✅ | Get AI summaries |
| `/api/profile/:username` | GET | ❌ | Public profile |

---

## 7. AI INTEGRATION

### 7.1 Get OpenRouter API Key

1. Go to https://openrouter.ai
2. Sign up / Login
3. Navigate to "API Keys"
4. Create new key
5. Copy the key

### 7.2 Configure AI

Add to `backend/.env`:

```bash
OPENROUTER_API_KEY="sk-or-v1-your-actual-key-here"
AI_MODEL="google/gemini-2.0-flash-001"
AI_CACHE_TTL_HOURS=24
```

### 7.3 Test AI Endpoints

```
POST http://localhost:5000/api/ai/generate-narrative
Headers:
Authorization: Bearer YOUR_ACCESS_TOKEN
Body:
{
  "forceRefresh": true
}
```

### 7.4 Available AI Models

| Model | Speed | Quality | Cost |
|-------|-------|---------|------|
| `google/gemini-2.0-flash-001` | Fast | Good | Low |
| `google/gemini-pro` | Medium | High | Medium |
| `anthropic/claude-3-haiku` | Fast | Good | Low |
| `openai/gpt-4-turbo` | Medium | Excellent | High |

---

## 8. GITHUB OAUTH SETUP

### 8.1 Create GitHub OAuth App

1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Fill in:
   - Application name: `CodeBoard`
   - Homepage URL: `http://localhost:3000`
   - Callback URL: `http://localhost:5000/api/auth/github/callback`
4. Click "Register application"
5. Copy Client ID
6. Generate and copy Client Secret

### 8.2 Configure OAuth

Add to `backend/.env`:

```bash
GITHUB_CLIENT_ID="your-client-id"
GITHUB_CLIENT_SECRET="your-client-secret"
```

### 8.3 OAuth Flow

```
1. User clicks "Connect GitHub"
2. Frontend redirects to: /api/auth/github
3. Backend redirects to GitHub OAuth page
4. User authorizes
5. GitHub redirects to callback URL with code
6. Backend exchanges code for access token
7. Backend fetches user profile
8. Backend creates/links account
9. Redirect to frontend with session
```

---

## 9. CODEBOARD STUDIO SETUP

### 9.1 Install Monaco Editor

```powershell
cd frontend
npm install @monaco-editor/react
```

### 9.2 Install Code Execution Dependencies

For Python execution in browser:
```powershell
npm install pyodide
```

### 9.3 Create Editor Component

Create `frontend/src/components/studio/CodeEditor.tsx`:

```typescript
'use client';

import Editor from '@monaco-editor/react';
import { useState } from 'react';

export default function CodeEditor() {
  const [code, setCode] = useState('// Start coding...');
  const [language, setLanguage] = useState('javascript');
  
  return (
    <Editor
      height="500px"
      language={language}
      value={code}
      onChange={(value) => setCode(value || '')}
      theme="vs-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        wordWrap: 'on',
      }}
    />
  );
}
```

### 9.4 Code Execution Sandbox

The Studio uses a sandboxed execution environment:

- **JavaScript/TypeScript**: Runs in isolated iframe
- **Python**: Uses Pyodide (Python compiled to WASM)
- **C++**: Remote execution service (later phase)

---

## 10. TESTING

### 10.1 Backend Testing

```powershell
cd backend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- --testPathPattern=auth
```

### 10.2 Frontend Testing

```powershell
cd frontend

# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

### 10.3 Manual Testing Checklist

**Authentication:**
- [ ] Register new account
- [ ] Login with correct credentials
- [ ] Login with wrong password (should fail)
- [ ] Access protected route without token (should fail)
- [ ] Refresh token when expired

**Profile:**
- [ ] View own profile
- [ ] Update profile info
- [ ] View public profile without login
- [ ] Toggle recruiter mode

**Projects:**
- [ ] Create new project
- [ ] Edit project
- [ ] Delete project
- [ ] Feature/unfeature project

**AI Features:**
- [ ] Generate growth narrative
- [ ] Generate recruiter summary
- [ ] Invalidate and regenerate

---

## 11. PRODUCTION BUILD

### 11.1 Backend Production Build

```powershell
cd backend

# Build TypeScript
npm run build

# Test production build locally
npm run start:prod
```

### 11.2 Frontend Production Build

```powershell
cd frontend

# Build for production
npm run build

# Test production build locally
npm run start
```

### 11.3 Pre-Deployment Checklist

- [ ] All environment variables set for production
- [ ] Database migrations applied
- [ ] API endpoints tested
- [ ] Error handling in place
- [ ] Rate limiting configured
- [ ] CORS configured for production domain
- [ ] Security headers enabled
- [ ] Logging configured
- [ ] SSL/HTTPS configured

---

## 12. DEPLOYMENT

### 12.1 Deploy Backend to Railway

**Step 1: Create Railway Account**
1. Go to https://railway.app
2. Sign up with GitHub

**Step 2: Create New Project**
1. Click "New Project"
2. Select "Deploy from GitHub repo"
3. Select your repository
4. Choose the `backend` folder

**Step 3: Add PostgreSQL**
1. Click "New" → "Database" → "PostgreSQL"
2. Link to your service

**Step 4: Configure Environment Variables**
1. Click on your service
2. Go to "Variables"
3. Add all variables from `.env`

**Step 5: Configure Build**
```
Root Directory: backend
Build Command: npm run build
Start Command: npm run start:prod
```

**Step 6: Deploy**
1. Railway auto-deploys on push
2. Check logs for any issues

**Step 7: Get Production URL**
- Your API will be at: `https://your-app.railway.app`

### 12.2 Deploy Frontend to Vercel

**Step 1: Create Vercel Account**
1. Go to https://vercel.com
2. Sign up with GitHub

**Step 2: Import Project**
1. Click "Add New" → "Project"
2. Select your repository
3. Set root directory to `frontend`

**Step 3: Configure Environment Variables**
```
NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

**Step 4: Deploy**
1. Click "Deploy"
2. Wait for build to complete

**Step 5: Configure Custom Domain (Optional)**
1. Go to "Settings" → "Domains"
2. Add your custom domain
3. Configure DNS

### 12.3 Post-Deployment

**1. Update Backend CORS:**
Add production frontend URL to allowed origins.

**2. Update OAuth Callback URLs:**
Update GitHub OAuth app with production URLs.

**3. Test All Features:**
- [ ] Registration/Login
- [ ] Protected routes
- [ ] AI features
- [ ] Public profiles
- [ ] Recruiter mode

---

## 13. MONITORING & MAINTENANCE

### 13.1 Logging

**Backend Logging (using Pino):**
```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
});

logger.info('Server started');
logger.error({ err }, 'Something went wrong');
```

### 13.2 Error Tracking

Consider adding:
- **Sentry** for error tracking
- **LogTail** for log aggregation
- **Uptime Robot** for uptime monitoring

### 13.3 Database Backups

**Railway PostgreSQL:**
- Automatic daily backups included
- Manual backup: Use pgAdmin or pg_dump

### 13.4 Scaling

**Railway:**
- Increase RAM/CPU in settings
- Add autoscaling

**Vercel:**
- Automatically scales
- Configure Edge functions for performance

---

## 14. TROUBLESHOOTING

### 14.1 Common Issues

**"Cannot connect to database"**
```
✓ Check DATABASE_URL format
✓ Verify PostgreSQL is running
✓ Check username/password
✓ Ensure database exists
```

**"Prisma generate fails"**
```
✓ Run: npx prisma format
✓ Run: npx prisma validate
✓ Check schema syntax
✓ Ensure DATABASE_URL is set
```

**"JWT errors"**
```
✓ Check JWT_SECRET is set
✓ Verify token format: Bearer <token>
✓ Check token expiration
```

**"CORS errors"**
```
✓ Check FRONTEND_URL is correct
✓ Verify origin in CORS config
✓ Check for trailing slashes
```

**"AI not working"**
```
✓ Check OPENROUTER_API_KEY is set
✓ Verify API key is valid
✓ Check model name
✓ View error logs
```

### 14.2 Getting Help

1. Check the logs: `console.log` or logging service
2. Search error message online
3. Check GitHub issues
4. Ask in Discord/community
5. File a new issue with reproduction steps

### 14.3 Useful Commands

```powershell
# Check running processes
netstat -an | findstr :5000

# Kill port (if stuck)
npx kill-port 5000
npx kill-port 3000

# Clear npm cache
npm cache clean --force

# Reinstall node_modules
rm -rf node_modules
npm install

# Reset Prisma
npx prisma migrate reset --force
```

---

## 🎉 CONGRATULATIONS!

You've completed the CodeBoard setup! You now have:

- ✅ Full-stack development environment
- ✅ Database with proper schema
- ✅ Authentication system
- ✅ AI-powered features
- ✅ Production deployment

**Next Steps:**
1. Build more frontend pages
2. Add more platform integrations
3. Implement CodeBoard Studio
4. Add verified badges system
5. Launch and get users!

---

<p align="center">
  <strong>CodeBoard</strong> — Where developers don't just showcase growth — they actively create it.
</p>
