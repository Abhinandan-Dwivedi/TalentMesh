# TalentMesh — Full-Stack Microservices Job Portal

**TalentMesh** is a production-oriented, event-driven job portal built on a decoupled microservices architecture. It pairs a **Next.js 16** App Router web client with four **Express 5 / TypeScript** backend services, backed by **PostgreSQL (Neon)**, **Redis**, **Apache Kafka**, **Cloudinary**, and **Google Gemini AI** (`gemini-2.5-flash`).

> **Project Status:** Core backend microservices (`auth`, `utils`, `user`, `job`) and the primary Next.js frontend routes (authentication, job board, recruiter & company management, user profiles, AI Career Guide, and AI ATS Resume Analyzer) are implemented. Subscriptions (`/subscribe`) are currently marked as *Coming Soon* pending the payment service integration.

---

## Key Capabilities

### For Job Seekers
- **Account & Profile Management:** JWT-based authentication (`15d` expiry), profile editing, avatar & PDF resume uploads to Cloudinary, and skill tagging.
- **Job Discovery & Applications:** Search and filter active job listings, view company & role details, and track application status (`Submitted`, `Rejected`, `Hired`).
- **AI Career Advisor:** Generates structured career paths, matching roles, and skill-gap learning roadmaps from a user's skill set via Google Gemini (`POST /api/utils/career`).
- **AI ATS Resume Analyzer:** Evaluates uploaded PDF resumes via Gemini multimodal inference, returning an ATS compatibility score (`0–100`), category breakdowns, strengths, and prioritized recommendations (`POST /api/utils/resume-analyser`).

### For Recruiters
- **Company Management:** Create and manage company profiles with logo uploads (`POST /api/job/company/new`, `DELETE /api/job/company/:companyId`).
- **Job Lifecycle Management:** Publish and update job listings with role metadata, salary, openings, work mode (`On-site`, `Remote`, `Hybrid`), and employment type (`Full-time`, `Part-time`, `Contract`, `Internship`).
- **Applicant Review & Async Notifications:** Review applicants per job and update application status—automatically publishing email notifications through Kafka (`send-mail` topic).

### Platform & Infrastructure Engineering
- **Event-Driven Email Pipeline:** Password resets (`auth`) and application status updates (`job`) decouple SMTP delivery using Kafka producers and a dedicated consumer in `utils`.
- **Short-Lived Token Caching:** 15-minute password-reset tokens stored and validated in **Redis**.
- **Idempotent Schema Bootstrapping:** Database enums and relational tables are initialized safely on service startup (`CREATE TYPE IF NOT EXISTS` / `CREATE TABLE IF NOT EXISTS`).

---

## System Architecture

```mermaid
flowchart TB
    User(["Browser / Client"])

    subgraph Web["Frontend Tier"]
        Next["Next.js 16 App Router (:3000)"]
    end

    subgraph Services["Backend Microservices"]
        Auth["Auth Service (:5000)"]
        Utils["Utils Service (:5001)"]
        UserSvc["User Service (:5002)"]
        Job["Job Service (:5003)"]
    end

    subgraph Data["Data & Messaging"]
        PG[("Neon PostgreSQL")]
        Redis[("Redis")]
        Kafka[["Apache Kafka\n(topic: send-mail)"]]
    end

    subgraph External["External APIs"]
        Cloudinary["Cloudinary CDN"]
        Gemini["Google Gemini AI\n(gemini-2.5-flash)"]
        SMTP["Gmail SMTP\n(Nodemailer)"]
    end

    User --> Next
    Next --> Auth & UserSvc & Job & Utils

    Auth --> PG
    Auth --> Redis
    Auth --> Kafka
    Auth --> Utils

    UserSvc --> PG
    UserSvc --> Utils

    Job --> PG
    Job --> Kafka
    Job --> Utils

    Kafka --> Utils
    Utils --> Cloudinary
    Utils --> Gemini
    Utils --> SMTP
```

### Services Overview

| Service | Directory | Default Port | Core Responsibilities |
| --- | --- | --- | --- |
| **Frontend** | `frontend/` | `3000` | Next.js App Router UI, dark/light theme, auth cookies, job board, recruiter/profile dashboards, AI tools |
| **Auth Service** | `Services/auth/` | `5000` | User registration, bcrypt password hashing, JWT issuance, Redis password-reset tokens, Kafka mail events, user/skill DB init |
| **Utils Service** | `Services/utils/` | `5001` | Cloudinary media/PDF uploads, Kafka `send-mail` consumer + Nodemailer SMTP, Gemini AI career advisor & ATS resume analyzer |
| **User Service** | `Services/user/` | `5002` | Authenticated user profiles, avatar & resume updates, skill CRUD, job application submission & history |
| **Job Service** | `Services/job/` | `5003` | Recruiter company CRUD, job posting CRUD, public job filtering, applicant review & Kafka status notifications, job DB init |

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js `16.0.2` (App Router), React `19.2.0`, TypeScript `^5`, Tailwind CSS `^4`, Radix UI (`avatar`, `dialog`, `dropdown-menu`, `label`, `popover`, `select`, `slot`), Lucide Icons, `next-themes`, `axios`, `js-cookie`, `react-hot-toast` |
| **Backend** | Node.js `20+`, Express `5.x`, TypeScript `5.9.3` (ESM) |
| **Database** | PostgreSQL via `@neondatabase/serverless` |
| **Cache / Ephemeral State** | Redis (`redis ^5.9.0`) |
| **Event Streaming & Mail** | Apache Kafka (`kafkajs ^2.2.4`), Nodemailer (`nodemailer ^7.0.10`) |
| **Media & AI** | Cloudinary (`cloudinary ^2.8.0`), Multer (`multer ^2.0.2`), DataURI (`datauri ^4.1.0`), Google GenAI SDK (`@google/genai ^1.29.0`, `gemini-2.5-flash`) |
| **Auth & Security** | `jsonwebtoken`, `bcrypt`, `cors` |

---

## Project Structure

```text
TalentMesh-jobP/
├── frontend/                        # Next.js 16 App Router application
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/              # login, register, forgot, reset/[token]
│   │   │   ├── about/               # Platform information page
│   │   │   ├── account/             # Profile, skills, applied jobs, recruiter companies
│   │   │   ├── company/[id]/        # Public company profile & open jobs
│   │   │   ├── jobs/                # Job listings & job detail pages ([id])
│   │   │   ├── subscribe/           # Subscription coming-soon page
│   │   │   ├── layout.tsx           # Root layout, AppProvider & ThemeProvider
│   │   │   └── page.tsx             # Home (Hero, CareerGuide, ResumeAnalyzer)
│   │   ├── components/              # NavBar, Hero, JobCard, CarrerGuide, ResumeAnalyzer, UI primitives
│   │   ├── context/AppContext.tsx   # Global auth state & API client helpers
│   │   └── type.ts                  # Shared frontend TypeScript interfaces
│   ├── next.config.ts
│   └── package.json
└── Services/
    ├── auth/                        # Auth & user/skills schema bootstrap (:5000)
    │   └── src/
    │       ├── controllers/auth.ts
    │       ├── middleware/multer.ts
    │       ├── routes/auth.ts
    │       ├── utils/               # db.ts, buffer.ts, errorhandler.ts, trycatch.ts
    │       ├── app.ts
    │       ├── index.ts
    │       ├── producer.ts
    │       └── template.ts
    ├── utils/                       # Media uploads, Gemini AI, Kafka mail consumer (:5001)
    │   └── src/
    │       ├── consumer.ts
    │       ├── index.ts
    │       └── routes.ts
    ├── user/                        # Profiles, skills & candidate applications (:5002)
    │   └── src/
    │       ├── controllers/user.ts
    │       ├── middleware/          # auth.ts, multer.ts
    │       ├── routes/user.ts
    │       ├── utils/               # db.ts, buffer.ts, errorHandler.ts, TryCatch.ts
    │       └── index.ts
    └── job/                         # Companies, jobs & recruiter review (:5003)
        └── src/
            ├── controllers/job.ts
            ├── middlewares/         # auth.ts, multer.ts
            ├── routes/job.ts
            ├── utils/               # db.ts, buffer.ts, errorHandler.ts, TryCatch.ts
            ├── app.ts
            ├── index.ts
            ├── producer.ts
            └── template.ts
```

---

## Database Schema

Schemas and PostgreSQL enums are automatically verified/created on startup by `Services/auth/src/index.ts` and `Services/job/src/index.ts`.

- **Auth Service (`Services/auth/src/index.ts`):**
  - Enum: `user_role` (`'jobseeker'`, `'recruiter'`)
  - Tables:
    - `users` (`user_id`, `name`, `email`, `password`, `phone_number`, `role`, `bio`, `resume`, `resume_public_id`, `profile_pic`, `profile_pic_public_id`, `created_at`, `subscription`)
    - `skills` (`skill_id`, `name`)
    - `user_skills` (`user_id`, `skill_id`)
- **Job Service (`Services/job/src/index.ts`):**
  - Enums:
    - `job_type` (`'Full-time'`, `'Part-time'`, `'Contract'`, `'Internship'`)
    - `work_location` (`'On-site'`, `'Remote'`, `'Hybrid'`)
    - `application_status` (`'Submitted'`, `'Rejected'`, `'Hired'`)
  - Tables:
    - `companies` (`company_id`, `name`, `description`, `website`, `logo`, `logo_public_id`, `recruiter_id`, `created_at`)
    - `jobs` (`job_id`, `title`, `description`, `salary`, `location`, `job_type`, `openings`, `role`, `work_location`, `company_id`, `posted_by_recuriter_id`, `created_at`, `is_active`)
    - `applications` (`application_id`, `job_id`, `applicant_id`, `applicant_email`, `status`, `resume`, `applied_at`, `subscribed`)

---

## API Reference

### Auth Service — `/api/auth` (`:5000`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a `recruiter` or `jobseeker` (multipart `file` resume required for jobseekers) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return `15d` JWT + user profile |
| `POST` | `/api/auth/forgot` | Public | Store 15-minute reset token in Redis and publish reset email to Kafka (`send-mail`) |
| `POST` | `/api/auth/reset/:token` | Public | Validate Redis reset token and update user password |

### Utils Service — `/api/utils` (`:5001`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/utils/upload` | Internal | Upload (and optionally destroy previous `public_id`) buffer to Cloudinary |
| `POST` | `/api/utils/career` | Public | Generate JSON career roadmap & skills-to-learn from `skills` using Gemini |
| `POST` | `/api/utils/resume-analyser` | Public | Analyze base64 PDF (`pdfBase64`) and return ATS score & structured feedback |

### User Service — `/api/user` (`:5002`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/user/me` | JWT | Fetch authenticated user's profile |
| `GET` | `/api/user/:userId` | JWT | Fetch user profile and aggregated skills |
| `PUT` | `/api/user/update/profile` | JWT | Update `name`, `phoneNumber`, and `bio` |
| `PUT` | `/api/user/update/pic` | JWT | Upload/replace profile picture via Utils service |
| `PUT` | `/api/user/update/resume` | JWT | Upload/replace resume PDF via Utils service |
| `POST` | `/api/user/skill/add` | JWT | Add a skill to the authenticated user |
| `PUT` | `/api/user/skill/delete` | JWT | Remove a skill from the authenticated user |
| `POST` | `/api/user/apply/job` | JWT | Apply to an active job |
| `GET` | `/api/user/application/all` | JWT | List all applications submitted by the authenticated user |

### Job Service — `/api/job` (`:5003`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/job/company/new` | JWT (Recruiter) | Create a company with logo upload |
| `DELETE` | `/api/job/company/:companyId` | JWT (Recruiter) | Delete a company owned by the recruiter |
| `GET` | `/api/job/company/all` | JWT (Recruiter) | List all companies owned by the authenticated recruiter |
| `GET` | `/api/job/company/:id` | Public | Get company details and associated jobs |
| `POST` | `/api/job/new` | JWT (Recruiter) | Publish a new job posting |
| `PUT` | `/api/job/:jobId` | JWT (Recruiter) | Update an existing job posting |
| `GET` | `/api/job/all` | Public | List active jobs (supports query filters) |
| `GET` | `/api/job/:jobId` | Public | Fetch single job details |
| `GET` | `/api/job/application/:jobId` | JWT (Recruiter) | View all applications for a specific job |
| `PUT` | `/api/job/application/update/:id` | JWT (Recruiter) | Update application status (`Submitted` / `Rejected` / `Hired`) and notify applicant via Kafka |

---

## Local Development Setup

### Prerequisites
- **Node.js `20+`** and **npm**
- **PostgreSQL** connection string (e.g., [Neon](https://neon.tech))
- **Redis** instance (used by `auth` for password reset tokens)
- **Apache Kafka** broker reachable at `localhost:9092` (used by `auth`, `job`, and `utils`)
- **Cloudinary** account (avatar, logo, and resume storage)
- **Google Gemini API Key** (`API_KEY_GEMINI`)
- **Gmail SMTP** credentials (App Password recommended for Nodemailer)

### Environment Variables

Create a `.env` file inside each backend service directory (never commit `.env` files to version control):

<details>
<summary><strong>Services/auth/.env</strong></summary>

```env
PORT=5000
DB_URL=postgresql://user:password@host/dbname?sslmode=require
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=replace_with_strong_random_secret
Kafka_Broker=localhost:9092
Frontend_Url=http://localhost:3000
Redis_Url=redis://localhost:6379
```

</details>

<details>
<summary><strong>Services/utils/.env</strong></summary>

```env
PORT=5001
CLOUD_NAME=your_cloudinary_cloud_name
API_KEY=your_cloudinary_api_key
API_SECRET=your_cloudinary_api_secret
Kafka_Broker=localhost:9092
SMTP_USER=your_gmail_address
SMTP_PASS=your_gmail_app_password
API_KEY_GEMINI=your_gemini_api_key
```

</details>

<details>
<summary><strong>Services/user/.env</strong></summary>

```env
PORT=5002
DB_URL=postgresql://user:password@host/dbname?sslmode=require
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=replace_with_strong_random_secret
```

</details>

<details>
<summary><strong>Services/job/.env</strong></summary>

```env
PORT=5003
DB_URL=postgresql://user:password@host/dbname?sslmode=require
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=replace_with_strong_random_secret
Kafka_Broker=localhost:9092
```

</details>

> **Important:** `DB_URL` and `JWT_SEC` must match across `auth`, `user`, and `job`. Variable names such as `Kafka_Broker`, `Frontend_Url`, and `Redis_Url` are case-sensitive as read from `process.env`.

### Running Locally

Start **Redis** and **Kafka (`localhost:9092`)**, then run each service in its own terminal:

```bash
# 1. Utils Service (:5001) — start first so UPLOAD_SERVICE & Kafka consumer are ready
cd Services/utils && npm install && npm run dev

# 2. Auth Service (:5000) — bootstraps users & skills tables
cd Services/auth && npm install && npm run dev

# 3. User Service (:5002)
cd Services/user && npm install && npm run dev

# 4. Job Service (:5003) — bootstraps companies, jobs & applications tables
cd Services/job && npm install && npm run dev

# 5. Frontend (:3000)
cd frontend && npm install && npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to AWS (Production Guide)

TalentMesh maps cleanly onto AWS using a single HTTPS entry point (**CloudFront / Application Load Balancer**) with path-based routing across the four backend services so the Next.js frontend and APIs avoid cross-origin friction.

### Recommended AWS Architecture

```mermaid
flowchart TB
    Client(["Users (HTTPS)"])
    CF["Amazon CloudFront + Route 53 + ACM (TLS)"]
    FE["Next.js Frontend\n(AWS Amplify or ECS Fargate :3000)"]
    ALB["Application Load Balancer (ALB)\nPath-Based Routing"]

    subgraph VPC["Amazon VPC (Private Subnets)"]
        Auth["ECS / EC2: Auth (:5000)"]
        Utils["ECS / EC2: Utils (:5001)"]
        UserSvc["ECS / EC2: User (:5002)"]
        Job["ECS / EC2: Job (:5003)"]

        Redis[("Amazon ElastiCache\n(Redis)")]
        MSK[["Amazon MSK\n(Kafka: send-mail)")]
        RDS[("Amazon RDS PostgreSQL\nor Neon Serverless")]
    end

    Secrets["AWS Secrets Manager /\nSSM Parameter Store"]

    Client --> CF
    CF --> FE
    CF --> ALB
    ALB -->|"/api/auth/*"| Auth
    ALB -->|"/api/utils/*"| Utils
    ALB -->|"/api/user/*"| UserSvc
    ALB -->|"/api/job/*"| Job

    Auth & UserSvc & Job -->|Private VPC| Utils
    Auth & UserSvc & Job --> RDS
    Auth --> Redis
    Auth & Job --> MSK
    MSK --> Utils
    Secrets -.-> Auth & Utils & UserSvc & Job
```

### AWS Service Mapping

| TalentMesh Component | Recommended AWS Service | Notes |
| --- | --- | --- |
| **Next.js Frontend (`frontend/`)** | **AWS Amplify Hosting** or **ECS Fargate** | Builds with `npm run build` (`next build --webpack`); serve via CloudFront + Route 53 + ACM SSL |
| **Backend Services (`auth`, `utils`, `user`, `job`)** | **Amazon ECS (Fargate)** + **ECR**, or **EC2 + PM2** behind an **ALB** | Use ALB path rules to route `/api/auth/*`, `/api/utils/*`, `/api/user/*`, and `/api/job/*` to target groups on ports `5000–5003` |
| **PostgreSQL (`DB_URL`)** | **Amazon RDS for PostgreSQL** (or external **Neon**) | Place RDS in private subnets; enable SSL (`?sslmode=require`) |
| **Redis (`Redis_Url`)** | **Amazon ElastiCache for Redis** | Used by `Services/auth` for 15-minute password reset tokens; restrict access via security groups |
| **Kafka (`Kafka_Broker`)** | **Amazon MSK** (or self-managed Kafka on EC2) | Update `Kafka_Broker` to MSK bootstrap endpoints (`host1:9092,host2:9092`). Note: `producer.ts` defaults `replicationFactor: 1` when auto-creating `send-mail`; pre-create the `send-mail` topic in MSK if your cluster enforces higher replication |
| **Secrets & Env Config** | **AWS Secrets Manager / SSM Parameter Store** | Inject `JWT_SEC`, `DB_URL`, `API_KEY_GEMINI`, `CLOUD_NAME`, `API_KEY`, `API_SECRET`, `SMTP_USER`, `SMTP_PASS` at runtime—never bake `.env` files into Docker images |

### Pre-Deployment Production Checklist

Before cutting a production build for AWS, review these codebase-specific items:

1. **Externalize Frontend API URLs (`frontend/src/context/AppContext.tsx`)**
   - Currently `utils_service`, `auth_service`, `user_service`, and `job_service` in `frontend/src/context/AppContext.tsx` point to `http://localhost:5000–5003`.
   - Before deploying to AWS, replace them with `process.env.NEXT_PUBLIC_AUTH_SERVICE_URL`, `NEXT_PUBLIC_UTILS_SERVICE_URL`, `NEXT_PUBLIC_USER_SERVICE_URL`, and `NEXT_PUBLIC_JOB_SERVICE_URL` (or point them to your unified ALB domain, e.g., `https://api.yourdomain.com`).
2. **Use Private Networking for `UPLOAD_SERVICE`**
   - Set `UPLOAD_SERVICE` in `auth`, `user`, and `job` to the internal VPC DNS / Service Connect endpoint of `utils` (e.g., `http://utils.talentmesh.local:5001`, or `http://localhost:5001` if running all services via PM2 on a single EC2 instance) to avoid public internet round-trips and extra NAT/egress charges.
3. **Restrict CORS & Set `Frontend_Url`**
   - Update `Frontend_Url` in `Services/auth` to your production HTTPS domain (e.g., `https://talentmesh.yourdomain.com`) so password reset links resolve properly.
   - Tighten `app.use(cors())` across all four Express services to explicitly allow your production frontend origin.
4. **Production Build & Start Commands**
   - **Backend microservices** (`Services/auth`, `Services/utils`, `Services/user`, `Services/job`):
     ```bash
     npm ci
     npx tsc
     npm start   # runs: node dist/index.js
     ```
   - **Frontend** (`frontend/`):
     ```bash
     npm ci
     npm run build
     npm start   # runs: next start
     ```
5. **Health Checks & Process Management**
   - If deploying on **EC2**, run the compiled `dist/index.js` processes under **PM2** behind **Nginx** reverse proxy with Certbot/ACM TLS.
   - If deploying on **ECS Fargate**, configure ALB target group health checks and CloudWatch Logs (`awslogs` driver) for each service container.

---

## Roadmap

- [ ] Externalize `frontend/src/context/AppContext.tsx` service URLs via `NEXT_PUBLIC_*` environment variables for zero-code AWS promotion across staging/production
- [ ] Implement the Payment & Subscription microservice (`:5004`) and replace the placeholder state on `/subscribe`
- [ ] Add `Dockerfile`s per service and a root `docker-compose.yml` for one-command local startup (Kafka, Redis, and all 4 services)
- [ ] Add `/health` endpoints to all four Express services for ALB/ECS target health checks
- [ ] Add integration/unit test suites and GitHub Actions CI/CD pipeline deploying to AWS ECR / ECS
