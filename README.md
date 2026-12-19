# Vettora

**Find Talent. See Potential.**

Vettora is an AI-powered recruitment intelligence platform built as a modular ES-module monorepo (`client` + `server`).

## Milestone 01 — Foundation, Dashboard & Job Management

Implemented in Commit 01:
- **Monorepo Architecture**: Separate `client` (React + Vite + Tailwind CSS) and `server` (Node.js + Express + MongoDB/Mongoose) workspaces with root `concurrently` scripts.
- **Vettora Design System**: Linear/Stripe/Vercel/Notion-inspired UI with CSS variables, Inter/Manrope typography, and reusable UI primitives (`Button`, `Input`, `Textarea`, `Select`, `Modal`, `Card`, `Badge`, `Table`, `StatCard`, `EmptyState`, `LoadingState`, `PageHeader`).
- **Recruiter Authentication**: Register, login, logout, bcrypt password hashing, JWT authentication, protected API routes, and persistent frontend sessions.
- **Recruiter Dashboard**: Real-time job stats, Recharts pipeline/trend/source analytics, recent activity feed, recent jobs table, and quick actions.
- **Job Management CRUD**: Create, list (search, filter by department/status, sort), view details, edit, and delete job openings with Zod validation.
- **Extensible AI & Data Foundation**: `Candidate`, `Evaluation`, and `Activity` Mongoose schemas plus decoupled `AIProvider` / `GeminiProvider` interfaces ready for Commits 02–04.

## Prerequisites

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`
- **MongoDB** `>= 6.x` (local `mongod` or MongoDB Atlas URI)

## Setup & Running Locally

1. **Install dependencies** (root, server, and client):
   ```bash
   npm run install:all
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `.env` (or `server/.env`) and set `MONGODB_URI` and `JWT_SECRET`.
   - Copy `client/.env.example` to `client/.env`.

3. **Run development servers**:
   ```bash
   npm run dev
   ```
   Or run them independently:
   ```bash
   npm run server
   npm run client
   ```

4. **Build frontend for production**:
   ```bash
   npm run build
   ```

## API Endpoints (Commit 01)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API health check |
| POST | `/api/auth/register` | Public | Register a recruiter account |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT |
| GET | `/api/auth/me` | Protected | Get authenticated recruiter profile |
| POST | `/api/jobs` | Protected | Create a new job opening |
| GET | `/api/jobs` | Protected | List/search/filter recruiter's jobs |
| GET | `/api/jobs/:id` | Protected | Get job details by ID |
| PUT | `/api/jobs/:id` | Protected | Update job opening |
| DELETE | `/api/jobs/:id` | Protected | Delete job opening |
| GET | `/api/dashboard/stats` | Protected | Dashboard metrics, pipeline & recent jobs |
| GET | `/api/dashboard/activity` | Protected | Recent recruiter activity feed |
