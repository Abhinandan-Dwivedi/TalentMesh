# TalentMesh — Job Portal

> **Status: Work in Progress**  
> The backend microservices (`auth`, `utils`, `user`, `job`) are implemented, while the Next.js `frontend` is currently scaffolded and under active development.

TalentMesh is a full-stack, microservices-based job portal platform built with **Node.js**, **Express 5**, **TypeScript**, **Neon PostgreSQL**, **Redis**, **Apache Kafka**, **Cloudinary**, **Google Gemini AI**, and **Next.js**.

---

## Architecture

```mermaid
flowchart LR
    Client["Next.js Frontend (:3000)"]
    Auth["Auth Service (:5000)"]
    Utils["Utils Service (:5001)"]
    User["User Service (:5002)"]
    Job["Job Service (:5003)"]

    DB[("Neon PostgreSQL")]
    Redis[("Redis")]
    Kafka[["Kafka (topic: send-mail)"]]
    Cloud["Cloudinary"]
    Gemini["Google Gemini AI (gemini-2.5-flash)"]
    SMTP["Gmail SMTP (Nodemailer)"]

    Client --> Auth & User & Job & Utils

    Auth --> DB
    Auth --> Redis
    Auth --> Kafka
    Auth --> Utils

    User --> DB
    User --> Utils

    Job --> DB
    Job --> Kafka
    Job --> Utils

    Kafka --> Utils
    Utils --> Cloud
    Utils --> Gemini
    Utils --> SMTP
```

### Services Overview

| Service | Directory | Default Port | Responsibility |
| --- | --- | --- | --- |
| **Frontend** | `frontend/` | `3000` | Next.js web application *(in progress)* |
| **Auth Service** | `Services/auth/` | `5000` | Registration, login, JWT auth, password reset (Redis + Kafka), user/skill DB initialization |
| **Utils Service** | `Services/utils/` | `5001` | Cloudinary file uploads, Kafka email consumer (Nodemailer), Gemini AI career advisor & ATS resume analyzer |
| **User Service** | `Services/user/` | `5002` | User profiles, avatar/resume updates, skills management, job applications |
| **Job Service** | `Services/job/` | `5003` | Company CRUD, job postings CRUD, application management, company/job/application DB initialization |

---

## Tech Stack

- **Frontend:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.1`, TypeScript, Tailwind CSS `4.3.3`
- **Backend:** Node.js, Express `5.x`, TypeScript `5.9.3` (ESM)
- **Database:** PostgreSQL via `@neondatabase/serverless`
- **Caching / Tokens:** Redis (`redis`) for password-reset tokens
- **Messaging / Async Email:** Apache Kafka (`kafkajs`) + Nodemailer (`nodemailer`)
- **File Storage:** Multer (`multer`), DataURI (`datauri`), Cloudinary (`cloudinary`)
- **AI Features:** Google GenAI SDK (`@google/genai`, `gemini-2.5-flash`)
- **Security:** `bcrypt`, `jsonwebtoken`, `cors`

---

## Project Structure

```text
TalentMesh_Job Portal/
├── frontend/                  # Next.js App Router frontend (scaffolded, WIP)
│   ├── src/app/
│   ├── next.config.ts
│   └── package.json
└── Services/
    ├── auth/                  # Authentication & account initialization service
    │   └── src/
    │       ├── controllers/auth.ts
    │       ├── middleware/multer.ts
    │       ├── routes/auth.ts
    │       ├── utils/         # db.ts, buffer.ts, errorhandler.ts, trycatch.ts
    │       ├── app.ts
    │       ├── index.ts
    │       ├── producer.ts
    │       └── template.ts
    ├── utils/                 # Uploads, AI endpoints, and Kafka email consumer
    │   └── src/
    │       ├── consumer.ts    # Kafka consumer ("send-mail") + Nodemailer
    │       ├── index.ts
    │       └── routes.ts      # Cloudinary + Gemini AI routes
    ├── user/                  # User profile, skills, and job applications service
    │   └── src/
    │       ├── controllers/user.ts
    │       ├── middleware/    # auth.ts, multer.ts
    │       ├── routes/user.ts
    │       ├── utils/         # db.ts, buffer.ts, errorHandler.ts, TryCatch.ts
    │       └── index.ts
    └── job/                   # Company, job listing, and application review service
        └── src/
            ├── controllers/job.ts
            ├── middlewares/   # auth.ts, multer.ts
            ├── routes/job.ts
            ├── utils/         # db.ts, buffer.ts, errorHandler.ts, TryCatch.ts
            ├── app.ts
            ├── index.ts
            ├── producer.ts
            └── template.ts
```

---

## Database Schema

Tables and enums are created automatically on startup by `Services/auth/src/index.ts` and `Services/job/src/index.ts`:

- **Auth Service (`Services/auth`):**
  - Enum: `user_role` (`'jobseeker'`, `'recruiter'`)
  - Tables: `users`, `skills`, `user_skills`
- **Job Service (`Services/job`):**
  - Enums: `job_type` (`'Full-time'`, `'Part-time'`, `'Contract'`, `'Internship'`), `work_location` (`'On-site'`, `'Remote'`, `'Hybrid'`), `application_status` (`'Submitted'`, `'Rejected'`, `'Hired'`)
  - Tables: `companies`, `jobs`, `applications`

---

## API Endpoints

### Auth Service (`/api/auth` — Port `5000`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a `recruiter` or `jobseeker` (multipart `file` resume required for jobseekers) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT (`15d`) + profile |
| `POST` | `/api/auth/forgot` | Public | Generate a 15-minute reset token in Redis and publish reset email to Kafka |
| `POST` | `/api/auth/reset/:token` | Public | Verify reset token in Redis and update password |

### Utils Service (`/api/utils` — Port `5001`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/utils/upload` | Upload (and optionally replace via `public_id`) a file buffer to Cloudinary |
| `POST` | `/api/utils/career` | Generate AI career path & skill recommendations from `skills` using Gemini |
| `POST` | `/api/utils/resume-analyser` | Analyze a base64 PDF resume (`pdfBase64`) and return an ATS score & suggestions |

### User Service (`/api/user` — Port `5002`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/user/me` | JWT | Get authenticated user's profile |
| `GET` | `/api/user/:userId` | JWT | Get a user's profile and aggregated skills |
| `PUT` | `/api/user/update/profile` | JWT | Update `name`, `phoneNumber`, and `bio` |
| `PUT` | `/api/user/update/pic` | JWT | Upload/replace profile picture via Utils service |
| `PUT` | `/api/user/update/resume` | JWT | Upload/replace resume PDF via Utils service |
| `POST` | `/api/user/skill/add` | JWT | Add a skill to the authenticated user |
| `PUT` | `/api/user/skill/delete` | JWT | Remove a skill from the authenticated user |
| `POST` | `/api/user/apply/job` | JWT | Apply to a job |
| `GET` | `/api/user/application/all` | JWT | List all applications for the authenticated user |

### Job Service (`/api/job` — Port `5003`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/job/company/new` | JWT (Recruiter) | Create a company with logo upload |
| `DELETE` | `/api/job/company/:companyId` | JWT (Recruiter) | Delete a company owned by the recruiter |
| `GET` | `/api/job/company/all` | JWT | List all companies for the recruiter |
| `GET` | `/api/job/company/:id` | Public | Get company details and associated jobs |
| `POST` | `/api/job/new` | JWT (Recruiter) | Create a job posting |
| `PUT` | `/api/job/:jobId` | JWT (Recruiter) | Update a job posting |
| `GET` | `/api/job/all` | Public | List active jobs (with filters) |
| `GET` | `/api/job/:jobId` | Public | Get single job details |
| `GET` | `/api/job/application/:jobId` | JWT (Recruiter) | Get all applications for a job |
| `PUT` | `/api/job/application/update/:id` | JWT (Recruiter) | Update application status (`Submitted` / `Rejected` / `Hired`) and notify applicant via Kafka |

---

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **Neon PostgreSQL** database connection string
- **Redis** instance (required by `Services/auth` for password reset tokens)
- **Apache Kafka** broker running at `localhost:9092` (used by `auth`, `job`, and `utils`)
- **Cloudinary** account (for resume/avatar/logo uploads)
- **Google Gemini API Key** (for AI career path and resume analyzer endpoints)
- **Gmail SMTP credentials** (App Password recommended for Nodemailer)

---

## Environment Variables

Create a `.env` file inside each service folder (`Services/auth/.env`, `Services/utils/.env`, `Services/user/.env`, `Services/job/.env`).

### `Services/auth/.env`
```env
PORT=5000
DB_URL=your_neon_postgresql_connection_string
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=your_jwt_secret
Kafka_Broker=localhost:9092
Frontend_Url=http://localhost:3000
Redis_Url=your_redis_connection_url
```

### `Services/utils/.env`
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

### `Services/user/.env`
```env
PORT=5002
DB_URL=your_neon_postgresql_connection_string
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=your_jwt_secret
```

### `Services/job/.env`
```env
PORT=5003
DB_URL=your_neon_postgresql_connection_string
UPLOAD_SERVICE=http://localhost:5001
JWT_SEC=your_jwt_secret
Kafka_Broker=localhost:9092
```

> Make sure `JWT_SEC` and `DB_URL` match across `auth`, `user`, and `job`.

---

## Getting Started

Install dependencies in each directory and run the services in separate terminals.

### 1. Start Infrastructure
Ensure **Redis** and **Kafka** (`localhost:9092`) are running before starting the backend services.

### 2. Run Backend Services

**Utils Service (`:5001`):**
```bash
cd Services/utils
npm install
npm run dev
```

**Auth Service (`:5000`):**
```bash
cd Services/auth
npm install
npm run dev
```

**User Service (`:5002`):**
```bash
cd Services/user
npm install
npm run dev
```

**Job Service (`:5003`):**
```bash
cd Services/job
npm install
npm run dev
```

*(Each backend service uses `concurrently "tsc -w" "nodemon dist/index.js"` for `npm run dev`, and `npm run build` / `npm start` for production builds.)*

### 3. Run Frontend (`:3000`)

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Roadmap (Remaining Work)

- [ ] Build out the Next.js frontend UI (authentication pages, job board, recruiter dashboard, user profile, AI career advisor & ATS resume analyzer views)
- [ ] Connect frontend pages to the `auth`, `user`, `job`, and `utils` APIs
- [ ] Add a root-level orchestration script or Docker Compose setup for Kafka, Redis, and all microservices
- [ ] Add automated tests across services
