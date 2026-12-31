# Sports Talent Connect

Full-stack web application where **coaches** discover, shortlist, annotate, and compare emerging **athletes** across five sports: **Football**, **Cricket**, **Athletics**, **Basketball**, and **Badminton**.

> **Synthetic data notice:** All seeded athlete profiles, metrics, achievements, highlights, and demo accounts are strictly fictional. No real people or personal contact details are stored or used.

## Features

- **Role-based accounts (`coach` / `athlete`)** with JWT authentication, `bcrypt` password hashing, rate-limited auth endpoints, and server-side RBAC + ownership enforcement.
- **5-sport configuration (`/api/sports`)** defining valid positions, measurable metrics, units, min/max ranges, and scoring direction (`higher` or `lower` is better).
- **Athlete Directory (`/discover`)** with name search, combined filters (`sport`, `position`, `ageGroup`, `location`, `graduationYear`), sport-gated direction-aware metric benchmark filtering, sorting, pagination, and URL-saved filters.
- **Athlete Detail (`/athletes/:id`)** showing profile measurements, all sport-specific metrics with units/direction, performance score bars, bio, strengths, achievements, and highlights.
- **Athlete Profile Create/Edit (`/profile`)** with dynamic sport-specific position options and metric fields, inline accessible validation, achievements, and highlights.
- **Coach Shortlist & Comparison (`/shortlist`, `/compare`)** with MongoDB-backed unique shortlist entries, live navbar counts, persistent scout notes (`PATCH`), and side-by-side comparison of 2–3 athletes (highlighting best metrics for same-sport comparisons and showing common fields only for mixed sports).
- **Responsive & accessible UI** verified down to `360px` mobile with `44px` touch targets, keyboard focus indicators, skip links, ARIA live announcements, and loading/empty/error states.
- **Single-origin production serving**: Express serves the built Vite client (`client/dist`) and `/api/*` from the same origin with SPA refresh fallback (while unknown `/api/*` routes return JSON `404`).

## Tech Stack

- **Frontend (`/client`)**: React, TypeScript, Vite, Tailwind CSS, React Router
- **Backend (`/server`)**: Node.js, Express, TypeScript, Mongoose, Zod, JWT, bcrypt, Helmet, CORS, `express-rate-limit`
- **Database**: MongoDB Atlas (accessed exclusively through the REST API)

## Local Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and fill in `MONGODB_URI`, `JWT_SECRET` (at least 32 characters), and `SEED_DEMO_PASSWORD` (at least 8 characters, required only for seeding).
   - Optionally copy `client/.env.example` to `client/.env` if overriding `VITE_API_URL` during local development.
3. **Seed fictional data (safe to rerun):**
   ```bash
   npm run seed
   ```
   Upserts 25 fictional athletes (5 per sport), 1 demo coach, and 1 linked demo athlete.
4. **Run in development (two terminals):**
   ```bash
   npm --prefix server run dev
   npm --prefix client run dev
   ```
5. **Run tests & production build:**
   ```bash
   npm test
   npm run build
   ```
6. **Test the production build locally (single origin):**
   ```bash
   npm run build
   NODE_ENV=production PORT=4000 npm start
   ```
   Open `http://localhost:4000` (API served at `http://localhost:4000/api`).

## Demo Login Emails

Passwords are never stored in the repository. Use the value you set for `SEED_DEMO_PASSWORD` in `server/.env` when running `npm run seed`.

| Role | Email |
| --- | --- |
| Coach | `coach.demo@example.com` |
| Athlete | `athlete.demo@example.com` |

## API Endpoints

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and MongoDB connection status |
| `GET` | `/api/sports` | Public | 5-sport config (positions, metrics, ranges, direction) |
| `POST` | `/api/auth/register` | Public (rate-limited) | Register as `coach` or `athlete` |
| `POST` | `/api/auth/login` | Public (rate-limited) | Authenticate and receive JWT |
| `GET` | `/api/auth/me` | Authenticated | Current user (and athlete profile for athletes) |
| `GET` | `/api/athletes` | Coach | Search, filter, benchmark, sort, and paginate athletes |
| `POST` | `/api/athletes` | Athlete | Create own athlete profile |
| `GET` | `/api/athletes/me` | Athlete | Read own athlete profile |
| `PUT` | `/api/athletes/me` | Athlete | Create/update own athlete profile |
| `GET` | `/api/athletes/:id` | Coach / Owner | Read athlete profile (`403` for other athletes) |
| `PUT` | `/api/athletes/:id` | Owner Athlete | Update own athlete profile |
| `GET` | `/api/shortlist` | Coach | List shortlisted athletes and saved notes |
| `POST` | `/api/shortlist` | Coach | Add athlete to shortlist (`409` on duplicate) |
| `PATCH` | `/api/shortlist/:athleteId` | Coach | Update or clear scout note |
| `DELETE` | `/api/shortlist/:athleteId` | Coach | Remove athlete from shortlist |
| `GET` | `/api/coach/lists` | Coach | Hydrated shortlist, compare list (max 3), and notes |
| `POST/DELETE` | `/api/coach/shortlist/:athleteId` | Coach | Add/remove athlete from shortlist (`DELETE /shortlist` clears all) |
| `POST/DELETE` | `/api/coach/compare/:athleteId` | Coach | Add/remove athlete from compare (`DELETE /compare` clears all) |

## Deployment (Single Render Web Service)

- **Build Command:** `npm run install:all && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_ORIGIN` (your Render service URL)
- Never commit `.env` files or secrets to Git.
