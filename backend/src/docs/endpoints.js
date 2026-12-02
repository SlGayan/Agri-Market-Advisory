// Single source of truth for API documentation.
// Used by openapi.js (Swagger UI) and scripts/generate-postman.js (Postman collection).
// auth: 'public' | 'any' (any logged-in user) | array of roles
const P = 'public';
const ANY = 'any';

module.exports = [
  // ---------- Auth ----------
  { tag: 'Auth', method: 'post', path: '/auth/register', summary: 'Register a farmer or buyer', auth: P, success: 201,
    body: { name: 'Nimal Perera', email: 'nimal@example.lk', password: 'Farmer@123', phone: '0771234567', role: 'FARMER', district: 'Kandy' } },
  { tag: 'Auth', method: 'post', path: '/auth/login', summary: 'Login and receive a JWT', auth: P, success: 200,
    body: { email: 'farmer@agriportal.lk', password: 'Farmer@123' } },
  { tag: 'Auth', method: 'get', path: '/auth/me', summary: 'Current user profile', auth: ANY },
  { tag: 'Auth', method: 'post', path: '/auth/forgot-password', summary: 'Create a password reset token', auth: P,
    body: { email: 'farmer@agriportal.lk' } },
  { tag: 'Auth', method: 'post', path: '/auth/reset-password', summary: 'Reset password with token', auth: P,
    body: { token: '<reset token>', password: 'NewPass@123' } },

  // ---------- Users ----------
  { tag: 'Users', method: 'get', path: '/users', summary: 'List users (search, role, status, page, limit)', auth: ['ADMIN'],
    query: { page: 1, limit: 10, role: 'FARMER', search: '' } },
  { tag: 'Users', method: 'post', path: '/users', summary: 'Create an officer/admin/any account', auth: ['ADMIN'], success: 201,
    body: { name: 'New Officer', email: 'officer2@agriportal.lk', password: 'Officer@123', role: 'OFFICER' } },
  { tag: 'Users', method: 'get', path: '/users/{id}', summary: 'Get a user (admin or self)', auth: ANY },
  { tag: 'Users', method: 'put', path: '/users/{id}', summary: 'Update profile (admin can also set status)', auth: ANY,
    body: { name: 'Updated Name', phone: '0771234567', farmName: 'Green Valley Farm', district: 'Kandy' } },
  { tag: 'Users', method: 'delete', path: '/users/{id}', summary: 'Delete a user', auth: ['ADMIN'] },

  // ---------- Crop listings ----------
  { tag: 'Crops (Marketplace)', method: 'get', path: '/crops', summary: 'Browse available listings (search, categoryId, district, minPrice, maxPrice, sort, page, limit)', auth: P,
    query: { search: 'carrot', district: 'Nuwara Eliya', sort: 'price_asc', page: 1, limit: 12 } },
  { tag: 'Crops (Marketplace)', method: 'get', path: '/crops/mine', summary: "Farmer's own listings", auth: ['FARMER'] },
  { tag: 'Crops (Marketplace)', method: 'get', path: '/crops/{id}', summary: 'Listing details', auth: P },
  { tag: 'Crops (Marketplace)', method: 'post', path: '/crops', summary: 'Create a listing', auth: ['FARMER'], success: 201,
    body: { cropId: 1, title: 'Fresh Nuwara Eliya carrots', description: 'Harvested this week', pricePerKg: 210, quantityKg: 500, district: 'Nuwara Eliya', location: 'Kandapola', status: 'AVAILABLE' } },
  { tag: 'Crops (Marketplace)', method: 'put', path: '/crops/{id}', summary: 'Update a listing / change status', auth: ['FARMER', 'ADMIN'],
    body: { pricePerKg: 220, status: 'OUT_OF_STOCK' } },
  { tag: 'Crops (Marketplace)', method: 'delete', path: '/crops/{id}', summary: 'Delete a listing', auth: ['FARMER', 'ADMIN'] },

  // ---------- Catalog ----------
  { tag: 'Catalog', method: 'get', path: '/categories', summary: 'Crop categories', auth: P },
  { tag: 'Catalog', method: 'post', path: '/categories', summary: 'Create crop category', auth: ['ADMIN'], success: 201,
    body: { name: 'Leafy Greens', description: 'Gotukola, mukunuwenna, kangkung' } },
  { tag: 'Catalog', method: 'put', path: '/categories/{id}', summary: 'Update crop category', auth: ['ADMIN'], body: { name: 'Leafy Greens', description: 'Updated' } },
  { tag: 'Catalog', method: 'delete', path: '/categories/{id}', summary: 'Delete crop category', auth: ['ADMIN'] },
  { tag: 'Catalog', method: 'get', path: '/crop-types', summary: 'Crop master list', auth: P },
  { tag: 'Catalog', method: 'post', path: '/crop-types', summary: 'Create crop', auth: ['ADMIN'], success: 201, body: { name: 'Radish', categoryId: 1 } },
  { tag: 'Catalog', method: 'put', path: '/crop-types/{id}', summary: 'Update crop', auth: ['ADMIN'], body: { name: 'Radish', categoryId: 3 } },
  { tag: 'Catalog', method: 'delete', path: '/crop-types/{id}', summary: 'Delete crop', auth: ['ADMIN'] },
  { tag: 'Catalog', method: 'get', path: '/advisory-categories', summary: 'Advisory categories', auth: P },
  { tag: 'Catalog', method: 'get', path: '/markets', summary: 'Market locations', auth: P },
  { tag: 'Catalog', method: 'post', path: '/markets', summary: 'Create market', auth: ['ADMIN'], success: 201, body: { name: 'Anuradhapura', district: 'Anuradhapura' } },
  { tag: 'Catalog', method: 'put', path: '/markets/{id}', summary: 'Update market', auth: ['ADMIN'], body: { name: 'Anuradhapura', district: 'Anuradhapura' } },
  { tag: 'Catalog', method: 'delete', path: '/markets/{id}', summary: 'Delete market', auth: ['ADMIN'] },

  // ---------- Market prices ----------
  { tag: 'Market Prices', method: 'get', path: '/market-prices', summary: 'Price records (history). Filters: cropId, marketId, categoryId, search, from, to', auth: P,
    query: { page: 1, limit: 10, cropId: 1 } },
  { tag: 'Market Prices', method: 'get', path: '/market-prices/latest', summary: 'Latest price per crop+market with change vs previous record', auth: P,
    query: { search: '', marketId: '', categoryId: '' } },
  { tag: 'Market Prices', method: 'get', path: '/market-prices/trend', summary: 'Price history for charts', auth: P, query: { cropId: 1, days: 30 } },
  { tag: 'Market Prices', method: 'get', path: '/market-prices/compare', summary: 'Compare one crop across markets', auth: P, query: { cropId: 1 } },
  { tag: 'Market Prices', method: 'get', path: '/market-prices/{id}', summary: 'One price record', auth: P },
  { tag: 'Market Prices', method: 'post', path: '/market-prices', summary: 'Add a price record', auth: ['ADMIN', 'OFFICER'], success: 201,
    body: { cropId: 1, marketId: 1, pricePerKg: 235, unit: 'kg', source: 'Officer field survey', recordedDate: '2026-12-01' } },
  { tag: 'Market Prices', method: 'put', path: '/market-prices/{id}', summary: 'Update a price record', auth: ['ADMIN', 'OFFICER'], body: { pricePerKg: 240 } },
  { tag: 'Market Prices', method: 'delete', path: '/market-prices/{id}', summary: 'Delete a price record', auth: ['ADMIN', 'OFFICER'] },

  // ---------- Advisories ----------
  { tag: 'Advisories', method: 'get', path: '/advisories', summary: 'Published advisories (search, advisoryCategoryId, cropCategoryId)', auth: P, query: { search: 'fertilizer', page: 1, limit: 9 } },
  { tag: 'Advisories', method: 'get', path: '/advisories/manage', summary: "Officer's own advisories incl. drafts (admin: all)", auth: ['OFFICER', 'ADMIN'] },
  { tag: 'Advisories', method: 'get', path: '/advisories/{id}', summary: 'Advisory details (drafts visible to author/admin)', auth: P },
  { tag: 'Advisories', method: 'post', path: '/advisories', summary: 'Create advisory', auth: ['OFFICER', 'ADMIN'], success: 201,
    body: { title: 'Managing leaf curl in chilli', summary: 'How to recognise and control leaf curl in chilli plants.', content: 'Leaf curl is spread by whiteflies and thrips...', practices: 'Remove infected plants\nUse yellow sticky traps', advisoryCategoryId: 6, cropCategoryId: 1, status: 'PUBLISHED' } },
  { tag: 'Advisories', method: 'put', path: '/advisories/{id}', summary: 'Update advisory / publish', auth: ['OFFICER', 'ADMIN'], body: { status: 'PUBLISHED' } },
  { tag: 'Advisories', method: 'delete', path: '/advisories/{id}', summary: 'Delete advisory', auth: ['OFFICER', 'ADMIN'] },

  // ---------- Weather ----------
  { tag: 'Weather', method: 'get', path: '/weather/locations', summary: 'Sri Lankan districts / agricultural areas', auth: P },
  { tag: 'Weather', method: 'get', path: '/weather/current', summary: 'Current weather (OpenWeatherMap). Use location or lat+lon', auth: P, query: { location: 'Kandy' } },
  { tag: 'Weather', method: 'get', path: '/weather/forecast', summary: '5-day forecast (OpenWeatherMap)', auth: P, query: { location: 'Kandy' } },

  // ---------- Inquiries ----------
  { tag: 'Inquiries', method: 'get', path: '/inquiries', summary: 'My inquiries (buyer: sent, farmer: received, admin: all)', auth: ['BUYER', 'FARMER', 'ADMIN'] },
  { tag: 'Inquiries', method: 'post', path: '/inquiries', summary: 'Buyer sends an inquiry about a listing', auth: ['BUYER'], success: 201,
    body: { listingId: 1, message: 'Can you deliver 100kg to Colombo this Friday?', quantityKg: 100 } },
  { tag: 'Inquiries', method: 'put', path: '/inquiries/{id}', summary: 'Farmer replies / changes status', auth: ['FARMER', 'ADMIN'], body: { reply: 'Yes, delivery is possible.', status: 'RESPONDED' } },
  { tag: 'Inquiries', method: 'delete', path: '/inquiries/{id}', summary: 'Buyer deletes own inquiry', auth: ['BUYER', 'ADMIN'] },

  // ---------- Announcements / Notifications ----------
  { tag: 'Announcements', method: 'get', path: '/announcements', summary: 'Active announcements', auth: P },
  { tag: 'Announcements', method: 'get', path: '/announcements/manage', summary: 'All announcements', auth: ['ADMIN', 'OFFICER'] },
  { tag: 'Announcements', method: 'post', path: '/announcements', summary: 'Create announcement', auth: ['ADMIN', 'OFFICER'], success: 201,
    body: { title: 'Yala season advice', content: 'Start land preparation before the first rains.', isActive: true } },
  { tag: 'Announcements', method: 'put', path: '/announcements/{id}', summary: 'Update announcement', auth: ['ADMIN', 'OFFICER'], body: { title: 'Yala season advice', content: 'Updated text', isActive: true } },
  { tag: 'Announcements', method: 'delete', path: '/announcements/{id}', summary: 'Delete announcement', auth: ['ADMIN', 'OFFICER'] },
  { tag: 'Notifications', method: 'get', path: '/notifications', summary: 'My notifications', auth: ANY },
  { tag: 'Notifications', method: 'put', path: '/notifications/read-all', summary: 'Mark all as read', auth: ANY },
  { tag: 'Notifications', method: 'put', path: '/notifications/{id}/read', summary: 'Mark one as read', auth: ANY },

  // ---------- Dashboard ----------
  { tag: 'Dashboard', method: 'get', path: '/dashboard', summary: 'Role-specific dashboard data', auth: ANY },
  { tag: 'Dashboard', method: 'get', path: '/dashboard/reports', summary: 'Admin reports and analytics', auth: ['ADMIN'] },
];
