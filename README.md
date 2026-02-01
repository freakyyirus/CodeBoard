# 🚀 CodeBoard

> **The Developer Identity & Growth Platform**  
> *"Where developers don't just showcase growth — they actively create it."*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)](https://www.postgresql.org/)

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Frontend Pages](#-frontend-pages)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**CodeBoard** is a next-generation developer portfolio platform that goes beyond static showcases. Unlike traditional portfolios, CodeBoard tracks, verifies, and narrates your growth as a developer.

### The Problem

- Developer portfolios are **static** and **unverifiable**
- Recruiters can't distinguish between genuine skills and copy-paste projects
- Platforms like Codolio show raw stats without **context** or **growth signals**
- Developers lose track of their learning journey

### The Solution

CodeBoard provides:

1. **Verified Skill Signals** — Trust badges that recruiters can rely on
2. **Learning Velocity Score** — Growth speed, not just raw numbers
3. **AI-Powered Narratives** — Your story, told by AI
4. **Recruiter Mode** — One-click professional view
5. **CodeBoard Studio** — AI-assisted coding workspace

---

## ✨ Key Features

### 🔐 Verified Skill Signals (Trust Layer)

| Badge | Description |
|-------|-------------|
| ✅ **Build Success** | GitHub repo passes CI/CD |
| 🌐 **Live Preview** | Project deployed (Vercel/Netlify) |
| 🔗 **Verified DSA** | LeetCode/Codeforces linked & verified |
| 🔄 **Actively Maintained** | Commits in last 30/60 days |

### 📈 Learning Velocity Score

Not just *how much* you know — but *how fast* you grow.

- **DSA Velocity**: +120 problems in 3 months
- **GitHub Activity**: Commits, PRs, stars over time
- **Skill Adoption Timeline**: React → Next.js → Databases
- **Trend Analysis**: Accelerating / Steady / Slowing

### 🤖 AI-Powered Features

| Feature | Description |
|---------|-------------|
| **Growth Narrative** | Human-readable story of your journey |
| **Recruiter Summary** | ATS-friendly, role-aware summary |
| **Skill Analysis** | AI-detected strengths and gaps |

### 👔 Recruiter Mode

One-click toggle to show a curated, professional view:

- AI-generated summary
- Best 3 projects
- DSA snapshot (not raw stats)
- Contact CTA (email, Calendly, LinkedIn)
- Hide clutter and streaks

### 🎯 Career Intent Mode

Personalize based on your goal:

| Mode | Emphasis |
|------|----------|
| **Internship** | Learning velocity, projects |
| **Full-Time** | Experience, impact |
| **Freelance** | Versatility, client work |
| **Hackathon** | Speed, innovation |

### 🤝 Collab & Referrals

- Endorsements from GitHub teammates
- Hackathon team links
- Open-source collaborators
- Lightweight. Optional. Powerful.

### 📤 Timeline Export

Export "My Dev Journey (2024–2026)" as:

- PDF document
- Social media image
- Shareable link

Perfect for LinkedIn and resumes.

### 💻 CodeBoard Studio (AI IDE)

Unified AI coding + DSA workspace:

- Monaco Editor (VS Code web)
- Languages: JavaScript, TypeScript, Python, C++
- AI Copilot with context from your history
- Hint mode, explain mode, optimize mode
- No tab switching — everything in one place

---

## 🛠 Tech Stack

### Backend

| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime |
| **Express.js** | Web framework |
| **TypeScript** | Type safety |
| **Prisma** | ORM & database toolkit |
| **PostgreSQL** | Database |
| **JWT** | Authentication |
| **OpenRouter** | AI API gateway |

### Frontend

| Technology | Purpose |
|------------|---------|
| **Next.js 14** | React framework |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling |
| **shadcn/ui** | Component library |
| **Zustand** | State management |
| **Monaco Editor** | Code editor |

### DevOps

| Technology | Purpose |
|------------|---------|
| **Vercel** | Frontend hosting |
| **Railway/Render** | Backend hosting |
| **GitHub Actions** | CI/CD |
| **Docker** | Containerization |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Next.js   │  │   Zustand   │  │   Monaco Editor     │  │
│  │   Pages     │  │   State     │  │   (CodeBoard Studio)│  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTPS
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND API                           │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Express   │  │  Services   │  │   Controllers       │  │
│  │   Router    │→ │   Layer     │→ │   Layer             │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                         │                                    │
│  ┌─────────────────────┴────────────────────────────────┐   │
│  │                   SERVICES                            │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐ │   │
│  │  │   AI   │ │Profile │ │Velocity│ │  Platform Sync │ │   │
│  │  │Service │ │Service │ │Service │ │    Service     │ │   │
│  │  └────────┘ └────────┘ └────────┘ └────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                        DATABASE                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   PostgreSQL                          │   │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐ │   │
│  │  │  Users │ │Projects│ │DSA Logs│ │  AI Summaries  │ │   │
│  │  └────────┘ └────────┘ └────────┘ └────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                         │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐ │
│  │ GitHub │ │LeetCode│ │OpenRouter│ │Vercel │ │ Codeforces │ │
│  │  API   │ │  API   │ │   AI    │ │  API  │ │    API     │ │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.0 or higher
- **PostgreSQL** 14.0 or higher
- **npm** or **pnpm**
- **Git**

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/codeboard.git
cd codeboard
```

2. **Setup Backend**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL and secrets
```

3. **Setup Database**

```bash
npx prisma migrate dev --name init
npx prisma generate
```

4. **Start Backend**

```bash
npm run dev
```

5. **Setup Frontend** (in new terminal)

```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with your API URL
npm run dev
```

6. **Open in browser**

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health: http://localhost:5000/api/health

---

## 📡 API Reference

### Base URL

```
Development: http://localhost:5000/api
Production:  https://api.codeboard.dev/api
```

### Authentication

All protected routes require a Bearer token:

```
Authorization: Bearer <your-jwt-token>
```

### Endpoints Overview

#### Auth (`/api/auth`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Create new account |
| POST | `/login` | Login and get tokens |
| POST | `/refresh` | Refresh access token |
| POST | `/logout` | Invalidate refresh token |
| GET | `/me` | Get current user |

#### Users (`/api/users`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get user profile |
| PUT | `/profile` | Update profile |
| GET | `/platforms` | Get linked platforms |
| POST | `/platforms` | Link a platform |

#### DSA (`/api/dsa`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/problems` | Get all problems |
| POST | `/problems` | Log a problem |
| GET | `/stats` | Get DSA statistics |
| GET | `/streak` | Get current streak |

#### Projects (`/api/projects`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get all projects |
| POST | `/` | Create project |
| PUT | `/:id` | Update project |
| DELETE | `/:id` | Delete project |
| PUT | `/:id/feature` | Toggle featured |

#### AI (`/api/ai`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/generate-narrative` | Generate growth narrative |
| POST | `/generate-recruiter-summary` | Generate recruiter summary |
| POST | `/skill-analysis` | Generate skill analysis |
| GET | `/summaries` | Get all cached summaries |
| POST | `/invalidate` | Force regeneration |

#### Profile (`/api/profile`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/:username` | Get public profile |
| GET | `/analytics` | Get profile analytics |
| GET | `/analytics/quick` | Quick dashboard stats |
| POST | `/projects/:id/click` | Track project click |
| GET | `/share-url` | Get shareable URLs |

#### Recruiter Mode (`/api/settings/recruiter-mode`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Get settings |
| PUT | `/` | Update settings |
| POST | `/toggle` | Toggle on/off |
| POST | `/reset` | Reset to defaults |

#### Platform Sync (`/api/platforms`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/sync-status` | All platform statuses |
| POST | `/sync-all` | Sync all platforms |
| POST | `/:platform/sync` | Sync specific platform |
| GET | `/:platform/sync-history` | Get sync history |

---

## 🖥 Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Marketing page |
| `/login` | Login | Sign in page |
| `/register` | Register | Sign up page |
| `/dashboard` | Dashboard | Main dashboard |
| `/dashboard/projects` | Projects | Project management |
| `/dashboard/dsa` | DSA | DSA tracking |
| `/dashboard/analytics` | Analytics | View analytics |
| `/dashboard/settings` | Settings | Profile settings |
| `/studio` | Studio | AI coding workspace |
| `/u/:username` | Public Profile | Public profile page |
| `/u/:username?recruiter=true` | Recruiter View | Recruiter mode |

---

## 🔐 Environment Variables

### Backend (`.env`)

```bash
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/codeboard"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# AI Service
OPENROUTER_API_KEY="your-openrouter-api-key"
AI_MODEL="google/gemini-2.0-flash-001"
AI_CACHE_TTL_HOURS=24

# GitHub OAuth
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Scoring Engine
SCORING_CRON_ENABLED=true
SCORING_CRON_SCHEDULE="0 0 * * *"
```

### Frontend (`.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🚢 Deployment

### Backend (Railway)

1. Create Railway project
2. Add PostgreSQL plugin
3. Connect GitHub repo
4. Set environment variables
5. Deploy

### Frontend (Vercel)

1. Import project from GitHub
2. Set environment variables
3. Deploy

### Docker

```bash
# Build
docker-compose build

# Run
docker-compose up -d
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Inspired by the need for better developer portfolios
- Built with love for the developer community
- Special thanks to the open-source community

---

<p align="center">
  <strong>CodeBoard</strong> — Your developer identity, verified and narrated.
</p>
