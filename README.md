# Agricultural Market & Crop Advisory Portal

IS 7108 Web Service Technology, Sabaragamuwa University of Sri Lanka (group project).

Full-stack app that connects farmers, buyers and agricultural officers in Sri Lanka.

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS 3, React Router, Axios, TanStack Query, Recharts, Lucide |
| Backend | Node.js 18+, Express, JWT, bcrypt, Joi, Helmet, rate limiting, Multer |
| Database | PostgreSQL + Prisma ORM (migrations + seed) |
| External service | OpenWeatherMap (current weather + 5-day forecast) |

## Quick start

See `docs/SETUP_GUIDE.md` for full steps. Short version:

```bash
# 1. Backend
cd backend
cp .env.example .env          # edit DATABASE_URL, JWT_SECRET, OPENWEATHER_API_KEY
npm install
npx prisma migrate dev --name init   # creates tables + the migrations folder
npm run seed                          # demo data
npm run dev                           # http://localhost:5000  (docs: /api/docs)

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                           # http://localhost:5173
```

## Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Administrator | admin@agriportal.lk | Admin@123 |
| Agricultural Officer | officer@agriportal.lk | Officer@123 |
| Farmer | farmer@agriportal.lk | Farmer@123 |
| Farmer 2 | farmer2@agriportal.lk | Farmer@123 |
| Buyer | buyer@agriportal.lk | Buyer@123 |

## Important honesty notes

- **Market prices** are an *internal* RESTful service. No official public Sri Lankan market price API was used. Prices are entered by admins/officers; each record has a source, market, date and unit. Seeded prices are labelled "Sample data (demo seed, not live)".
- **Weather** is real, from OpenWeatherMap. Without `OPENWEATHER_API_KEY` the API returns a clear 503 message and the UI shows it (no fake weather).
- **Forgot password**: there is no email server. In development the API returns the reset token so you can demo the flow. In production it would be emailed.

## Folder structure

```
agricultural-market-crop-portal/
  backend/   prisma/ (schema, seed)  src/ (config, controllers, services, routes, middleware, validators, utils, docs)
  frontend/  src/ (components, pages, layouts, hooks, services, context, routes, utils)
  docs/      API_DOCUMENTATION.md  DATABASE_DESIGN.md  SETUP_GUIDE.md  LEARNING_GUIDE.md  Agri-Portal.postman_collection.json
```
