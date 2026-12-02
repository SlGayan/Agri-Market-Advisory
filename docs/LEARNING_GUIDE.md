# Learning Guide (study this project without AI)

Goal: understand every file so you can rebuild it alone.
(ඉලක්කය: හැම file එකක්ම තේරුම් අරන් ඔයාටම ආයෙත් හදන්න පුළුවන් වෙන්න)

## The most important idea: request flow
```
React page -> Axios (services/api.js) -> Route -> Middleware (auth, role, validate) -> Controller -> Service -> Prisma -> PostgreSQL
```
(Request එකක් යන පිළිවෙල. Exam එකට මේක මතක තියාගන්න)

## Reading order (do each step, then close the file and rewrite it from memory)

### Backend (`backend/`)
1. `prisma/schema.prisma`: tables and relations. (database එකේ තියෙන tables)
2. `src/server.js` then `src/app.js`: how Express starts and which middleware runs. (server එක පටන් ගන්න හැටි)
3. `src/utils/` (`ApiError`, `asyncHandler`, `apiResponse`): small helpers used everywhere.
4. `src/middleware/`: `auth` (JWT check), `role` (RBAC), `validation` (Joi), `error` (one place for all errors).
5. `src/validators/auth.validator.js`: Joi rules.
6. `src/services/auth.service.js`, `src/controllers/auth.controller.js`, `src/routes/auth.routes.js`: one full feature (register, login, me).
7. `crop.*` files: full CRUD with ownership check (farmer can edit only own listing).
8. `market.service.js`: filtering, grouping, "price change" logic.
9. `weather.service.js`: calling an external API with `fetch`, timeout, error handling, cache.
10. `dashboard.controller.js`: counts and `groupBy` queries.
11. `prisma/seed.js`: how demo data is created.

### Frontend (`frontend/src/`)
1. `main.jsx`, `App.jsx`: providers and routes.
2. `services/api.js`, `services/index.js`: Axios instance, token interceptor, API functions.
3. `context/AuthContext.jsx`, `routes/ProtectedRoute.jsx`: login state and role protection.
4. `components/`: small reusable pieces (`Modal`, `FormInput`, `DataTable` ...).
5. `pages/public/Marketplace.jsx`: search + filters + pagination with TanStack Query.
6. `pages/app/MyListings.jsx`: create, edit, delete with `useMutation`, image upload.
7. `components/SimpleCrud.jsx`: how one generic component can replace many pages.
8. `pages/public/MarketPrices.jsx`: Recharts line and bar charts.

## Exercises (no AI)
| # | Task | Skill |
|---|---|---|
| 1 | Add `GET /api/about` that returns the project name | Express route |
| 2 | Add a `Review` model (rating, comment, buyer, listing), run a migration | Prisma |
| 3 | Build full CRUD `/api/reviews` (buyer creates, admin deletes) | route + validator + service + RBAC |
| 4 | Add `GET /api/crops?minQuantity=100` filter | query filtering |
| 5 | Show reviews on `ListingDetail.jsx` | React Query |
| 6 | Add a bar chart "average price per market" to the admin reports | aggregation + Recharts |
| 7 | Break things on purpose: remove `express.json()`, wrong JWT secret, remove `authorize`, then read the error | debugging |

## Exam-style questions to answer from memory
1. What is REST? List 5 HTTP methods and their status codes.
2. Difference between authentication and authorization? Where is each done in this project?
3. Why do we hash passwords? Why bcrypt?
4. What does a JWT contain? Where is it stored and sent?
5. Why separate controller and service?
6. What does Prisma migration do? What is a seed script?
7. How does the weather API call work and how are failures handled?
8. Why are market prices an internal service?
