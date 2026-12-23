# Sweety — Blood Glucose Tracker

A dark telemetry dashboard for recording up to four daily glucose readings and reviewing daily, month-to-date, and previous-month reports.

## Project structure

```text
frontend/   React app, package.json, Vite, Tailwind, and PostCSS config
backend/    API package.json, Express app, routes/controllers, and SQL schema
```

Each app has its own dependencies and scripts. The backend loads `backend/.env` first and then the root `.env` as a fallback; the root `.env` is ignored by Git.

## Stack

- React, Vite, Tailwind CSS, Framer Motion, Lucide React
- Node.js, Express, PostgreSQL, bcrypt, JWT
- Vitest and React Testing Library

## Run locally

1. Install Node.js 20+ and PostgreSQL 15+.
2. Create a database and copy `backend/.env.example` to `backend/.env` (or use the existing root `.env`). Set `DATABASE_URL` and a long random `JWT_SECRET`.
3. In `backend/`, run `npm install` and `npm start`.
4. In another terminal, run `npm install` and `npm run dev` from `frontend/`.
5. The Vite app runs at `http://localhost:5173`; API requests are proxied to `http://localhost:4000`.

The API creates its tables on startup. Use `npm run build` and `npm test` inside `frontend/`; use `npm test` inside `backend/` for backend validation and report tests.

## API

- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`
- `GET /api/readings?date=YYYY-MM-DD` — authenticated; optional date filter
- `POST /api/readings` — `{ date, slot, value }`
- `PUT /api/readings/:id` — `{ date, slot, value }`
- `DELETE /api/readings/:id`
- `GET /api/reports?date=YYYY-MM-DD` — daily, month-to-date, and previous-month aggregates

All reading endpoints require `Authorization: Bearer <token>`. Readings are scoped to the logged-in user. A database constraint enforces one slot per user/date and application validation enforces the four-reading daily limit. `GET /api/readings` returns an array by default; with `page` or `limit`, it returns `{ data, pagination }`. Reports include `label`, `startDate`, `endDate`, `count`, `highest`, `lowest`, `average`, `readings`, and month trend points.

## Assumptions

- Dates are calendar dates in the patient's local context and are stored as PostgreSQL `DATE`. Future-date validation compares `YYYY-MM-DD` strings against the server's local calendar date; run the backend in the intended patient timezone. The browser's local date is the default selected date.
- The app accepts glucose values from 40 to 600 mg/dl per the assignment. Status colors use the specified 70–140, 141–180, and out-of-range bands.
- The previous-month report always covers the entire calendar month immediately before the selected date's month.
- This starter targets a single local PostgreSQL database; production deployment should provide HTTPS and manage secrets outside source control.
