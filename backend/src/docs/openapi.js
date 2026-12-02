const endpoints = require('./endpoints');

const paths = {};
for (const e of endpoints) {
  const secured = e.auth !== 'public';
  const params = [...(e.path.match(/\{(\w+)\}/g) || [])].map((p) => ({
    name: p.slice(1, -1), in: 'path', required: true, schema: { type: 'integer' },
  }));
  Object.entries(e.query || {}).forEach(([name, example]) =>
    params.push({ name, in: 'query', required: false, schema: { type: typeof example === 'number' ? 'integer' : 'string' }, example }));
  const roles = Array.isArray(e.auth) ? `Roles: ${e.auth.join(', ')}` : e.auth === 'any' ? 'Any logged-in user' : 'Public';

  paths[e.path] = paths[e.path] || {};
  paths[e.path][e.method] = {
    tags: [e.tag],
    summary: e.summary,
    description: roles,
    ...(secured ? { security: [{ bearerAuth: [] }] } : {}),
    parameters: params,
    ...(e.body ? { requestBody: { required: true, content: { 'application/json': { example: e.body } } } } : {}),
    responses: {
      [e.success || 200]: {
        description: 'Success',
        content: { 'application/json': { example: { success: true, message: 'Request successful', data: {} } } },
      },
      400: { description: 'Validation error' },
      ...(secured ? { 401: { description: 'Not authenticated' }, 403: { description: 'Not allowed for this role' } } : {}),
      404: { description: 'Not found' },
    },
  };
}

module.exports = {
  openapi: '3.0.3',
  info: {
    title: 'Agricultural Market & Crop Advisory Portal API',
    version: '1.0.0',
    description: 'IS 7108 Web Service Technology. All responses use { success, message, data, meta? }.',
  },
  servers: [{ url: '/api' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths,
};
