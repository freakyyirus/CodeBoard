# 🏗️ CodeBoard System Architecture

> **Version 1.0** | **Last Updated:** January 29, 2026

This document outlines the dual architecture of CodeBoard: the **User Experience Flow** (how users interact with the app) and the **Technical System Architecture** (how the code works).

---

## 🔁 Part 1: User & App Flow Architecture

This section maps how a user moves through the application to achieve their goals.

### 1.1 Core Components
1.  **The Candidate (User)**: Developers building their portfolio.
2.  **The Recruiter (Viewer)**: Hiring managers viewing profiles.
3.  **The System**: CodeBoard platform mediating the experience.

### 1.2 User Journey Map

```mermaid
graph TD
    %% Entry Points
    Landing[📢 Landing Page] -->|Sign Up| Register[📝 Registration]
    Landing -->|Login| Login[🔐 Login]
    Landing -->|View Profile| PublicProfile[👤 Public Profile /u/:username]

    %% Onboarding Flow
    Register --> Onboarding[✨ One-Time AI Onboarding]
    Onboarding -->|Generate Resume| Dashboard[📊 Dashboard]

    %% Dashboard Loop
    Dashboard --> QuickActions{⚡ Quick Actions}
    QuickActions -->|Add Project| ProjectMgr[📁 Project Manager]
    QuickActions -->|Log Problem| DSATracker[🧩 DSA Tracker]
    QuickActions -->|Open Studio| Studio[💻 CodeBoard Studio]
    QuickActions -->|Edit Profile| ProfileSettings[⚙️ Settings]

    %% Data Flow to Public View
    ProjectMgr -->|Update| Database[(🗄️ Database)]
    DSATracker -->|Update| Database
    Studio -->|Verify Skill| Database

    %% Recruiter Flow
    Recruiter[👀 Recruiter] --> PublicProfile
    PublicProfile -->|Toggle View| RecruiterView[🧠 AI Recruiter Summary]
    RecruiterView -->|Download| ResumePDF[📄 Resume PDF]
```

### 1.3 Key User Modules

| Module | Description | Key Interactions |
|--------|-------------|------------------|
| **Auth & Onboarding** | Entry gate | Email/GitHub Auth, user preference collection. |
| **Developer Dashboard** | Command center | View heatmap, daily stats, AI insights, quick navigation. |
| **Project Hub** | Portfolio management | Create projects, attach GitHub repos, add rich descriptions and tags. |
| **DSA Tracker** | Skill evidence | Log LeetCode/Codeforces problems, visualize progress streaks. |
| **Public Profile** | The Product | A beautiful, shareable URL displaying the user's "Verified Narrative". |
| **CodeBoard Studio** | Verification | (Coming Soon) In-browser coding environment to verify skills securely. |

---

## ⚙️ Part 2: Technical System Architecture

This section details the software stack, data flow, and infrastructure.

### 2.1 High-Level Architecture

CodeBoard follows a **Modern Monolithic** architecture (splitting frontend and backend deployables but tightly integrated) to minimize latency and complexity, evolving into Microservices later if needed.

```mermaid
graph LR
    subgraph Client [💻 Client Side]
        NextJS[Next.js 14 App Client]
        Zustand[State Management]
        Axios[API Client]
    end

    subgraph Server [🚀 Server Side]
        LB[Load Balancer / Nginx]
        API[Node.js + Express API Gateway]
        
        subgraph Services [Internal Services]
            AuthService[🔐 Auth Service]
            UserService[👤 User Service]
            ProjectService[📁 Project Service]
            ScoringEngine[🏆 Scoring Engine]
            AIService[🤖 AI Service]
        end
    end

    subgraph Data [🗄️ Data Layer]
        Postgres[(PostgreSQL Primary)]
        Redis[(Redis Cache)]
    end

    subgraph External [🌍 External APIs]
        GitHub[GitHub API]
        OpenRouter[OpenRouter AI]
    end

    Client -- HTTPS/JSON --> LB
    LB --> API
    API --> AuthService
    API --> UserService
    API --> ProjectService
    API --> ScoringEngine
    API --> AIService
    
    AuthService -- Read/Write --> Postgres
    UserService -- Read/Write --> Postgres
    ScoringEngine -- Read/Write --> Postgres
    
    AIService -- Request --> OpenRouter
    AuthService -- OAuth --> GitHub
    ProjectService -- Sync --> GitHub
```

### 2.2 Tech Stack Reference

| Layer | Technology | Justification |
|-------|------------|---------------|
| **Frontend** | **Next.js 16 (React)** | Server-Side Rendering (SEO), App Router (Routing), Tailwind CSS (Styling). |
| **Backend** | **Node.js + Express** | High concurrency, vast ecosystem, unified language with frontend. |
| **Database** | **PostgreSQL** | Relational integrity for complex user-project-score relationships. |
| **ORM** | **Prisma** | Type-safe database access, automated migrations. |
| **AI** | **Google Gemini 2.0 (via OpenRouter)** | Fast, cost-effective generation of narratives and summaries. |
| **Infrastructure** | **Vercel (FE) + Railway (BE)** | Best-in-class deployment platforms for JS ecosystem. |

### 2.3 Data Flow & State Management

1.  **Frontend State (**`zustand`**)**:
    *   Holds `user` session (accessToken, basic info).
    *   Holds ephemeral UI state (modals, form inputs).
    *   **Optimistic Updates**: UI updates immediately (e.g., "Project Added") while background request syncs with DB.

2.  **API Communication**:
    *   **RESTful JSON API**: Standard `GET`, `POST`, `PUT`, `DELETE` endpoints.
    *   **JWT Authentication**: `Authorization: Bearer <token>` header on protected routes.
    *   **Interceptor pattern**: Automatically refreshes expired tokens transparently.

3.  **Database Strategy**:
    *   **Users**: Central identity table.
    *   **Projects**: One-to-many relation with Users.
    *   **DailyStats**: Time-series data for heatmaps.
    *   **Scoring**: Cron-job (or event-driven) calculation of user "Developer Score" based on activity.

### 2.4 Directory Structure

```bash
/
├── frontend/           # Next.js Application
│   ├── src/app/       # Routes & Pages
│   ├── src/components/# UI Library (Atomic Design)
│   └── src/lib/       # API clients & stores
│
├── backend/            # Express API Server
│   ├── src/controllers/# Request handlers
│   ├── src/services/   # Business logic (Heavy lifting)
│   ├── src/routes/     # Endpoint definitions
│   └── prisma/        # DB Schema & Migrations
```

---

## 🔒 Security Architecture

1.  **Authentication**:
    *   Access Tokens (Short-lived, 15m).
    *   Refresh Tokens (Long-lived, 7d, httpOnly cookie).
    *   Password Hashing (Bcrypt).
2.  **API Security**:
    *   `Helmet` for HTTP headers.
    *   `CORS` restricted to frontend domain.
    *   `express-validator` for input sanitization.
3.  **Environment**:
    *   Secrets managed via `.env` (never committed).
