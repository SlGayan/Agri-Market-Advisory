// Generates docs/Agri-Portal.postman_collection.json from src/docs/endpoints.js
const fs = require('fs');
const path = require('path');
const endpoints = require('../src/docs/endpoints');

const tokenScript = [
  'const json = pm.response.json();',
  "if (json.data && json.data.token) { pm.collectionVariables.set('token', json.data.token); }",
  "pm.test('Status is 200', () => pm.response.to.have.status(200));",
];

const logins = [
  ['Login as ADMIN', 'admin@agriportal.lk', 'Admin@123'],
  ['Login as OFFICER', 'officer@agriportal.lk', 'Officer@123'],
  ['Login as FARMER', 'farmer@agriportal.lk', 'Farmer@123'],
  ['Login as BUYER', 'buyer@agriportal.lk', 'Buyer@123'],
].map(([name, email, password]) => ({
  name,
  event: [{ listen: 'test', script: { type: 'text/javascript', exec: tokenScript } }],
  request: {
    method: 'POST',
    header: [{ key: 'Content-Type', value: 'application/json' }],
    body: { mode: 'raw', raw: JSON.stringify({ email, password }, null, 2) },
    url: { raw: '{{baseUrl}}/auth/login', host: ['{{baseUrl}}'], path: ['auth', 'login'] },
  },
}));

const folders = new Map([['Quick Login (sets {{token}})', logins]]);

for (const e of endpoints) {
  const segs = e.path.split('/').filter(Boolean).map((s) => (s.startsWith('{') ? ':' + s.slice(1, -1) : s));
  const hasId = segs.some((s) => s.startsWith(':'));
  const query = Object.entries(e.query || {}).map(([key, value]) => ({ key, value: String(value), disabled: value === '' }));
  const qs = query.filter((q) => !q.disabled).map((q) => `${q.key}=${q.value}`).join('&');
  const item = {
    name: `${e.method.toUpperCase()} ${e.path} - ${e.summary}`,
    request: {
      method: e.method.toUpperCase(),
      header: e.body ? [{ key: 'Content-Type', value: 'application/json' }] : [],
      ...(e.body ? { body: { mode: 'raw', raw: JSON.stringify(e.body, null, 2) } } : {}),
      url: {
        raw: `{{baseUrl}}/${segs.join('/')}${qs ? '?' + qs : ''}`,
        host: ['{{baseUrl}}'],
        path: segs,
        ...(query.length ? { query } : {}),
        ...(hasId ? { variable: [{ key: 'id', value: '1' }] } : {}),
      },
      description: `Access: ${Array.isArray(e.auth) ? e.auth.join(', ') : e.auth}. Expected status: ${e.success || 200}`,
    },
  };
  if (!folders.has(e.tag)) folders.set(e.tag, []);
  folders.get(e.tag).push(item);
}

const collection = {
  info: {
    name: 'Agricultural Market & Crop Advisory Portal',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    description: 'Run a request in "Quick Login" first. It saves the JWT in {{token}}.',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{token}}', type: 'string' }] },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:5000/api' },
    { key: 'token', value: '' },
  ],
  item: [...folders.entries()].map(([name, item]) => ({ name, item })),
};

const out = path.join(__dirname, '..', '..', 'docs', 'Agri-Portal.postman_collection.json');
fs.writeFileSync(out, JSON.stringify(collection, null, 2));
console.log('Postman collection written to', out);
