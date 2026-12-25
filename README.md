# Sweety — Blood Glucose Tracker

A dark telemetry dashboard for recording up to four daily glucose readings and reviewing daily, month-to-date, and previous-month reports.

## Project structure

```text
frontend/   React app, package.json, Vite, Tailwind, and PostCSS config
backend/    API package.json, Express app, routes/controllers, and SQL schema
docker-compose.yml  PostgreSQL, Redis, API, worker, and nginx frontend
```

Each app has its own dependencies and scripts. The backend loads `backend/.env` first and then the root `.env` as a fallback; both are ignored by Git. Copy `backend/.env.example` to `backend/.env` for local configuration. `frontend/.env.example` documents the frontend API base URL.

## Stack

- React, Vite, Tailwind CSS, Framer Motion, Lucide React
- Node.js, Express, PostgreSQL, bcrypt, JWT
- Vitest and React Testing Library

## Run locally without Docker

1. Install Node.js 20+ and PostgreSQL 15+.
2. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` and a long random `JWT_SECRET`. `REDIS_URL` is optional; without Redis, reports use PostgreSQL directly.
3. In `backend/`, run `npm install` and `npm start`.
4. In another terminal, run `npm install` and `npm run dev` from `frontend/`.
5. The Vite app runs at `http://localhost:5173`; requests go to the API at `http://localhost:4000`.

The API creates or upgrades its tables on startup. Use `npm run build` and `npm test` inside `frontend/`; use `npm test` inside `backend/` for backend validation. Start the daily queue worker with `npm run worker` or run one reminder pass immediately with `npm run reminder:run` from `backend/`.

## Run with Docker Compose

```sh
docker compose up --build
docker compose exec backend npm run seed
```

Open `http://localhost:5173`. Compose starts PostgreSQL and Redis with persistent volumes, waits for both health checks, then starts the API and reminder worker. To initialize or upgrade the schema manually, run `docker compose exec backend npm run seed`; this creates no accounts. To stop the stack, run `docker compose down`; use `docker compose down -v` only when you intend to delete the PostgreSQL and Redis volumes.

There are no demo accounts. Patients create an account at `/register`. Doctors create their own account at `/doctor/register` and sign in at `/doctor/login`. Doctors can browse registered patient names; report data stays private until the patient connects to that doctor by email in the **Your care team** section. The schema initialization command does not create or delete accounts.

## API

- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/readings?date=YYYY-MM-DD&page=1&limit=20` — authenticated; date and pagination filters are optional. Defaults are page 1 and 20 rows; limit is capped at 100. Pagination metadata is returned when either pagination parameter is supplied.
- `POST /api/readings` — `{ date, slot, value }`
- `PUT /api/readings/:id` — `{ date, slot, value }`
- `DELETE /api/readings/:id`
- `GET /api/reports?date=YYYY-MM-DD` — daily, month-to-date, and previous-month aggregates
- `GET /api/doctor/patients` — doctor-only list of assigned patients
- `GET /api/doctor/patients/:patientId/reports?date=YYYY-MM-DD` — doctor-only report for an assigned patient
- `GET /api/doctor/my-doctors` and `POST /api/doctor/connect` — patient-only doctor connection management (`{ "email": "doctor@example.com" }`)

All reading and report endpoints require `Authorization: Bearer <token>`. Readings are scoped to the logged-in user. A database constraint enforces one slot per user/date and application validation enforces the four-reading daily limit. `GET /api/readings` returns an array by default; with `page` or `limit`, it returns `{ data, pagination: { page, limit, total, totalPages } }`. Reports include `label`, `startDate`, `endDate`, `count`, `highest`, `lowest`, `average`, `readings`, and month trend points. Report results cache in Redis for five minutes and are invalidated after a reading changes. If Redis is unavailable, the API logs a warning and reads fresh data from PostgreSQL.

The BullMQ worker queues a reminder at 20:00 in `TZ` (UTC by default) and logs structured messages for patients with fewer than four readings. The one-off `npm run reminder:run` command can be used to trigger the same query without starting Redis.

## Assumptions

- Dates are calendar dates in the patient's local context and are stored as PostgreSQL `DATE`. Future-date validation compares `YYYY-MM-DD` strings against the server's local calendar date; run the backend in the intended patient timezone. The browser's local date is the default selected date.
- The app accepts glucose values from 40 to 600 mg/dl per the assignment. Status colors use the specified 70–140, 141–180, and out-of-range bands.
- The previous-month report always covers the entire calendar month immediately before the selected date's month.
- This starter targets a single local PostgreSQL database; production deployment should provide HTTPS and manage secrets outside source control.
