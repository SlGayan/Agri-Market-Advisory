# API Documentation

Interactive docs (Swagger UI): `http://localhost:5000/api/docs`. Postman collection: `docs/Agri-Portal.postman_collection.json`.
Base URL: `http://localhost:5000/api`. All bodies are JSON (except image upload: `multipart/form-data`, field `image`).

## Response format
```json
{ "success": true, "message": "Market prices retrieved successfully", "data": [], "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 1 } }
```
Errors: `{ "success": false, "message": "Validation failed", "errors": [{ "field": "email", "message": "email must be a valid email" }] }`

## Authentication
Send `Authorization: Bearer <JWT>` on protected routes. Get the token from `POST /auth/login`.

## HTTP status codes used
200 OK, 201 Created, 400 Validation error, 401 Not logged in / bad token, 403 Wrong role or not owner, 404 Not found, 409 Duplicate, 429 Rate limited, 502/503 External weather service problem.

## Endpoints (role access)
| Method | Path | Access |
|---|---|---|
| POST | /auth/register, /auth/login, /auth/forgot-password, /auth/reset-password | Public |
| GET | /auth/me | Any logged-in |
| GET/POST | /users | Admin |
| GET/PUT | /users/:id | Admin or self |
| DELETE | /users/:id | Admin |
| GET | /crops, /crops/:id | Public (only AVAILABLE listings in list) |
| GET | /crops/mine | Farmer |
| POST | /crops | Farmer |
| PUT/DELETE | /crops/:id | Owner farmer or Admin |
| GET | /categories, /crop-types, /advisory-categories, /markets | Public |
| POST/PUT/DELETE | /categories, /crop-types, /markets | Admin |
| GET | /market-prices, /market-prices/latest, /trend, /compare, /:id | Public |
| POST/PUT/DELETE | /market-prices | Admin, Officer |
| GET | /advisories, /advisories/:id | Public (published only; drafts to author/admin) |
| GET | /advisories/manage | Officer, Admin |
| POST/PUT/DELETE | /advisories | Officer (own) / Admin |
| GET | /weather/locations, /weather/current, /weather/forecast | Public |
| GET/PUT/DELETE/POST | /inquiries | Buyer (create, delete own), Farmer (list, reply), Admin |
| GET | /announcements | Public |
| GET/POST/PUT/DELETE | /announcements/manage, /announcements | Officer, Admin |
| GET/PUT | /notifications, /notifications/read-all, /notifications/:id/read | Any logged-in |
| GET | /dashboard | Any logged-in (data depends on role) |
| GET | /dashboard/reports | Admin |
| POST | /uploads | Farmer, Officer, Admin |

Note: `/api/crops` is the marketplace listing resource. The master crop list is `/api/crop-types`.

## Query parameters
- Pagination: `page`, `limit` (max 100).
- `/crops`: `search`, `categoryId`, `cropId`, `district`, `minPrice`, `maxPrice`, `sort` (newest, oldest, price_asc, price_desc).
- `/market-prices`: `cropId`, `marketId`, `categoryId`, `search`, `from`, `to`. `/latest` adds change vs previous record. `/trend?cropId=1&days=30`. `/compare?cropId=1`.
- `/advisories`: `search`, `advisoryCategoryId`, `cropCategoryId`.
- `/users`: `search`, `role`, `status`.

## Examples

### POST /auth/login
Request
```json
{ "email": "farmer@agriportal.lk", "password": "Farmer@123" }
```
Response 200
```json
{ "success": true, "message": "Login successful", "data": { "token": "eyJhbGciOi...", "user": { "id": 3, "name": "Sunil Bandara", "role": "FARMER" } } }
```

### POST /crops (Farmer)
```json
{ "cropId": 1, "title": "Fresh carrots", "pricePerKg": 210, "quantityKg": 500, "district": "Nuwara Eliya", "status": "AVAILABLE" }
```
Response 201: `{ "success": true, "message": "Crop listing created successfully", "data": { "id": 9, ... } }`

### GET /market-prices/latest?search=carrot
```json
{ "success": true, "data": [ { "crop": { "name": "Carrot" }, "market": { "name": "Dambulla" }, "pricePerKg": 214, "unit": "kg",
  "source": "Sample data (demo seed, not live)", "recordedDate": "2026-12-02", "previousPrice": 210, "change": 4, "changePercent": 1.9 } ] }
```

### Error: wrong role
`POST /crops` as a buyer returns 403 `{ "success": false, "message": "You do not have permission to perform this action" }`

## External service: OpenWeatherMap
- Service: https://openweathermap.org/api (free tier, API key required).
- Current weather: `GET https://api.openweathermap.org/data/2.5/weather`
- Forecast: `GET https://api.openweathermap.org/data/2.5/forecast` (5 days, 3-hour steps)
- Parameters we send: `lat`, `lon` (or `q=<name>,LK`), `units=metric`, `appid=<key from OPENWEATHER_API_KEY>`
- Key fields used from the JSON: `main.temp`, `main.humidity`, `wind.speed` (m/s, converted to km/h), `rain["1h"]` or `rain["3h"]` (missing means no rain, we return 0), `weather[0].description`, `weather[0].icon`.
- Our endpoints: `GET /api/weather/current?location=Kandy`, `GET /api/weather/forecast?location=Kandy` (also `lat` and `lon`).
- Errors handled: missing key (503), invalid key (502), unknown location (404), rate limit (503), timeout after 8 s and network failure (502). Results are cached for 10 minutes. The API key never reaches the browser.
- Market prices: no suitable official public API exists, so prices are an internal REST service (`/api/market-prices`) managed by admins and officers.
