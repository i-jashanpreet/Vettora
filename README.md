# Vettora

**Find Talent. See Potential.**

Vettora is an AI-powered recruitment intelligence platform built as an ES-module monorepo (`client` + `server`). It helps recruiters create job requisitions, bulk-upload and parse PDF/DOCX resumes, evaluate and rank candidates with explainable weighted AI scoring, compare shortlisted applicants, generate tailored interview questions, and author inclusive job postings with recruitment channel recommendations.

---

## Product Features

- **Recruiter Authentication & Isolation**: JWT-based registration, login, logout, bcrypt password hashing, and strict recruiter ownership checks across all resources.
- **Live Recruiter Dashboard**: Real-time MongoDB metrics (active jobs, uploaded candidates, screened count, shortlisted count, under-review count, pending screening jobs), Recharts analytics, top-scoring candidates, recent jobs, and activity feed.
- **Job Management**: Full CRUD for job requisitions with search, department/status filters, and sorting.
- **Bulk Resume Processing**: Drag-and-drop PDF & DOCX uploads (up to 50 files / 10 MB each), magic-byte content validation, SHA-256 duplicate detection, scanned-PDF (`ocr_required`) detection, and partial batch error isolation.
- **Explainable AI Screening & Ranking**: Google Gemini evaluation with Zod-validated structured JSON and deterministic server-side weighted scoring (`35%` Skills, `25%` Experience, `20%` Projects, `10%` Education, `10%` Requirements).
- **Candidate Intelligence**: Searchable candidate directory, 7-stage recruiter-controlled pipeline, detailed candidate profiles with original resume access, 2–3 candidate side-by-side comparison, and AI Interview Question Generator.
- **AI Job Generator & Platform Advisor**: Editable AI-generated job postings with per-section regeneration, saved job postings CRUD, and ranked recruitment platform recommendations.

---

## Technology Stack

- **Frontend**: React 18, Vite 7, Tailwind CSS 3, React Router DOM 7, Axios, Recharts, Lucide React
- **Backend**: Node.js (ESM), Express 4, MongoDB, Mongoose 8, JWT (`jsonwebtoken`), `bcrypt`, `zod`, `multer`, `helmet`, `cors`
- **Resume Parsing**: `pdf-parse` (PDF) & `mammoth` (DOCX)
- **AI Provider**: Google Gemini REST API via decoupled `AIProvider` / `GeminiProvider`

---

## Architecture & Project Structure

```text
vettora/
├── client/
│   └── src/
│       ├── components/       # UI primitives, common layout, dashboard, jobs, screening
│       ├── constants/        # Navigation, job & candidate pipeline options
│       ├── context/          # AuthContext
│       ├── hooks/            # useAuth, useDebounce
│       ├── layouts/          # AppLayout, AuthLayout
│       ├── pages/            # Auth, Dashboard, Jobs, Screening, Candidates, Generator, Settings
│       ├── routes/           # AppRoutes with ProtectedRoute
│       ├── services/         # Axios client & domain API services
│       ├── styles/           # Tailwind & Vettora CSS design tokens
│       └── utils/            # Formatters & className helpers
├── server/
│   └── src/
│       ├── config/           # env.js, db.js
│       ├── controllers/      # Auth, Job, Dashboard, Resume, Screening, Candidate, AI, JobPosting
│       ├── middleware/       # authMiddleware, validateMiddleware, uploadMiddleware, errorMiddleware
│       ├── models/           # User, Job, Candidate, Evaluation, JobPosting, Activity
│       ├── routes/           # Modular Express routers mounted under /api
│       ├── scripts/          # seedDemo.js (demo environment seeder & reset)
│       ├── services/         # Domain services & decoupled ai/ providers
│       ├── utils/            # AppError, asyncHandler, jwt, resumeParser
│       └── validators/       # Zod request & response schemas
├── .env.example
├── package.json
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** `>= 10.x`
- **MongoDB** `>= 6.x`

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Environment Variables
Copy the example files and configure your secrets:
```bash
cp .env.example .env
cp client/.env.example client/.env
```

Root `.env`:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/vettora
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_secret_min_32_chars
GEMINI_API_KEY=your_google_gemini_api_key
```

Frontend `client/.env`:
```env
VITE_API_URL=http://localhost:5001/api
```

> **Note**: On macOS, AirPlay Receiver often occupies port `5000`, so `5001` is recommended for local backend development.

### 3. MongoDB Setup
Start MongoDB locally (macOS Homebrew example):
```bash
brew services start mongodb/brew/mongodb-community
```

### 4. Gemini API Setup
1. Create an API key in Google AI Studio.
2. Add it to `GEMINI_API_KEY` in `.env` (never commit `.env` or expose the key in `client/`).

---

## Running Vettora

Start both backend and frontend concurrently:
```bash
npm run dev
```

Or run them independently:
```bash
npm run server
npm run client
```

Build the frontend for production:
```bash
npm run build
```

---

## API Endpoints

| Group | Method & Path | Auth | Description |
| --- | --- | --- | --- |
| Health | `GET /api/health` | Public | API health check |
| Auth | `POST /api/auth/register` | Public | Register recruiter |
| Auth | `POST /api/auth/login` | Public | Login & receive JWT |
| Auth | `GET /api/auth/me` | Protected | Get authenticated recruiter |
| Dashboard | `GET /api/dashboard/stats` | Protected | Live MongoDB stats, pipeline, top candidates |
| Dashboard | `GET /api/dashboard/activity` | Protected | Recent recruiter activity feed |
| Jobs | `POST /api/jobs`, `GET /api/jobs`, `GET/PUT/DELETE /api/jobs/:id` | Protected | Job requisition CRUD |
| Resumes | `POST /api/resumes/upload` | Protected | Bulk PDF/DOCX upload & extraction |
| Resumes | `GET /api/resumes/job/:jobId`, `GET/DELETE /api/resumes/:id` | Protected | Manage uploaded resumes |
| Screening | `POST /api/screening/:jobId/start`, `POST /api/screening/:jobId/recalculate` | Protected | Run/recalculate AI screening |
| Screening | `GET /api/screening/:jobId/results`, `GET /api/screening/candidate/:candidateId` | Protected | Ranked results & evidence |
| Candidates | `GET /api/candidates`, `GET /api/candidates/job/:jobId`, `GET /api/candidates/:id` | Protected | Candidate directory & profile |
| Candidates | `GET /api/candidates/:id/resume` | Protected | Authenticated original resume download/view |
| Candidates | `PATCH /api/candidates/:id/status`, `POST /api/candidates/compare` | Protected | Pipeline status & 2–3 candidate comparison |
| AI Tools | `POST /api/ai/generate-interview-questions` | Protected | Generate 8–10 tailored questions |
| AI Tools | `POST /api/ai/generate-job-description`, `POST /api/ai/regenerate-job-section` | Protected | Generate/refine job postings |
| AI Tools | `POST /api/ai/recommend-platforms` | Protected | Ranked recruitment channel advisor |
| Postings | `POST /api/job-postings`, `GET /api/job-postings`, `GET/PUT/DELETE /api/job-postings/:id` | Protected | Saved job postings CRUD |

---

## Demo Environment & Testing

Seed a safe, isolated demo recruiter account (`demo@vettora.ai` / `DemoPassword123!`) without affecting your existing data:
```bash
npm run seed:demo
```

Reset only the demo data when finished:
```bash
npm run reset:demo
```

*(Seeded demo evaluations are explicitly labeled `[DEMO EVALUATION]` and are distinct from live Gemini AI evaluations.)*
