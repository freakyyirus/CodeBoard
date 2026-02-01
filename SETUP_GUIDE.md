# CodeBoard Setup Guide

> **Your step-by-step checklist to get CodeBoard running**

---

## Prerequisites

- [ ] **Node.js 18+** installed ([download](https://nodejs.org))
- [ ] **Git** installed
- [ ] **Code editor** (VS Code recommended)

---

## Step 1: Database Setup (Choose One)

### Option A: Supabase (Easiest - 5 min)

1. [ ] Go to [supabase.com](https://supabase.com) and sign up
2. [ ] Click **"New Project"**
3. [ ] Name it `codeboard`, set a database password
4. [ ] Wait for project to initialize (~2 min)
5. [ ] Go to **Settings → Database → Connection String**
6. [ ] Copy the **URI** (starts with `postgresql://...`)
7. [ ] Save this - it's your `DATABASE_URL`

### Option B: Railway (Also Easy - 5 min)

1. [ ] Go to [railway.app](https://railway.app) and sign up
2. [ ] Click **"New Project" → "Provision PostgreSQL"**
3. [ ] Click on the PostgreSQL card → **"Variables"**
4. [ ] Copy `DATABASE_URL`
5. [ ] Save this - it's your `DATABASE_URL`

### Option C: Local PostgreSQL (Advanced)

1. [ ] Install PostgreSQL
2. [ ] Run: `createdb codeboard`
3. [ ] Your URL: `postgresql://postgres:password@localhost:5432/codeboard`

---

## Step 2: Configure Environment

```bash
# Navigate to backend
cd backend

# Copy example env file
cp .env.example .env
```

Now edit `.env` and fill in:

```env
# REQUIRED - paste your database URL from Step 1
DATABASE_URL="postgresql://..."

# REQUIRED - generate a random secret (32+ characters)
# Quick way: run `openssl rand -hex 32` or use any random string
JWT_SECRET="paste-a-random-32-character-string-here"
JWT_REFRESH_SECRET="paste-another-random-string-here"

# OPTIONAL - for AI features (can skip for now)
OPENROUTER_API_KEY=""
```

---

## Step 3: Initialize Database

```bash
cd backend
npm install
npx prisma migrate dev --name init
```

You should see: ✅ Your database is now in sync

---

## Step 4: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ Database connected
🚀 CodeBoard API Server
   Port: 5000
```

Test it: Open **http://localhost:5000/api/health**

---

## Step 5: Configure Frontend

```bash
# In a new terminal
cd frontend
cp .env.example .env.local
```

`.env.local` should contain:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Step 6: Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** - you should see CodeBoard! 🎉

---

## Optional: AI Features

To enable AI-powered summaries:

1. [ ] Go to [openrouter.ai](https://openrouter.ai)
2. [ ] Sign up and get an API key
3. [ ] Add to `backend/.env`:
   ```
   OPENROUTER_API_KEY="your-key-here"
   ```
4. [ ] Restart backend

---

## Optional: GitHub OAuth

For "Login with GitHub":

1. [ ] Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. [ ] Click **"New OAuth App"**
3. [ ] Fill in:
   - App name: `CodeBoard`
   - Homepage: `http://localhost:3000`
   - Callback: `http://localhost:5000/api/auth/github/callback`
4. [ ] Copy Client ID and Client Secret
5. [ ] Add to `backend/.env`:
   ```
   GITHUB_CLIENT_ID="..."
   GITHUB_CLIENT_SECRET="..."
   ```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Database connection failed" | Check DATABASE_URL is correct |
| "Port 5000 in use" | Change PORT in .env or kill the other process |
| "Module not found" | Run `npm install` again |
| Prisma errors | Run `npx prisma generate` |

---

## Quick Reference

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start dev server |
| `npx prisma studio` | View database in browser |
| `npx prisma migrate dev` | Apply database changes |
| `npx prisma generate` | Regenerate Prisma client |

---

## Checklist Summary

- [ ] Database created (Supabase/Railway/Local)
- [ ] `backend/.env` configured with DATABASE_URL, JWT_SECRET
- [ ] `npx prisma migrate dev` completed
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000
