# Setup Guide

## 1. Requirements
- Node.js 18 or newer (`node -v`)
- PostgreSQL 14 or newer (running locally)
- A free OpenWeatherMap API key: https://openweathermap.org/api (new keys can take up to ~2 hours to activate)
- Postman (optional)

## 2. Create the database
```sql
-- in psql or pgAdmin
CREATE DATABASE agri_portal;
```

## 3. Backend
```bash
cd backend
cp .env.example .env
```
Edit `.env`:
```
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/agri_portal?schema=public"
JWT_SECRET=<long random string>
OPENWEATHER_API_KEY=<your key>
```
Then:
```bash
npm install
npx prisma migrate dev --name init   # creates tables and backend/prisma/migrations
npm run seed                         # inserts demo data
npm run dev                          # API on http://localhost:5000
```
Check: http://localhost:5000/api/health and Swagger UI at http://localhost:5000/api/docs

Windows PowerShell: use `copy .env.example .env` instead of `cp`.

## 4. Frontend
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```
In development Vite forwards `/api` and `/uploads` to port 5000, so no CORS setup is needed.

## 5. Postman
Import `docs/Agri-Portal.postman_collection.json`. Run one request from the folder "Quick Login" first; it saves the JWT into `{{token}}`. Regenerate the collection any time with `npm run postman` (inside `backend`).

## 6. Useful commands
| Command | What it does |
|---|---|
| `npm run seed` | Clears tables and inserts demo data again |
| `npx prisma studio` | Visual database browser |
| `npm run db:reset` | Drops DB, re-applies migrations, re-seeds |
| `npm run build` (frontend) | Production build into `frontend/dist` |

## 7. Troubleshooting
- `Can't reach database server`: check PostgreSQL is running and `DATABASE_URL` is correct.
- `Missing JWT_SECRET`: you forgot to create `backend/.env`.
- Weather shows "not configured": add `OPENWEATHER_API_KEY`, restart the backend.
- Weather shows "key was rejected": wait for key activation, check you copied it fully.
- Port in use: change `PORT` in `.env` and the proxy target in `frontend/vite.config.js`.
