import api from './api';

const get = (url, params) => api.get(url, { params }).then((r) => r.data);
const post = (url, body) => api.post(url, body).then((r) => r.data);
const put = (url, body) => api.put(url, body).then((r) => r.data);
const del = (url) => api.delete(url).then((r) => r.data);

// Remove empty values so they are not sent as filters
const clean = (o = {}) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== '' && v !== null && v !== undefined));

export const authApi = {
  login: (b) => post('/auth/login', b),
  register: (b) => post('/auth/register', b),
  me: () => get('/auth/me'),
  forgot: (b) => post('/auth/forgot-password', b),
  reset: (b) => post('/auth/reset-password', b),
};
export const usersApi = {
  list: (p) => get('/users', clean(p)),
  create: (b) => post('/users', b),
  update: (id, b) => put(`/users/${id}`, b),
  remove: (id) => del(`/users/${id}`),
};
export const cropsApi = {
  list: (p) => get('/crops', clean(p)),
  mine: (p) => get('/crops/mine', clean(p)),
  get: (id) => get(`/crops/${id}`),
  create: (b) => post('/crops', b),
  update: (id, b) => put(`/crops/${id}`, b),
  remove: (id) => del(`/crops/${id}`),
};
export const catalogApi = {
  categories: () => get('/categories'),
  createCategory: (b) => post('/categories', b),
  updateCategory: (id, b) => put(`/categories/${id}`, b),
  removeCategory: (id) => del(`/categories/${id}`),
  cropTypes: () => get('/crop-types'),
  createCropType: (b) => post('/crop-types', b),
  updateCropType: (id, b) => put(`/crop-types/${id}`, b),
  removeCropType: (id) => del(`/crop-types/${id}`),
  advisoryCategories: () => get('/advisory-categories'),
  markets: () => get('/markets'),
  createMarket: (b) => post('/markets', b),
  updateMarket: (id, b) => put(`/markets/${id}`, b),
  removeMarket: (id) => del(`/markets/${id}`),
};
export const pricesApi = {
  list: (p) => get('/market-prices', clean(p)),
  latest: (p) => get('/market-prices/latest', clean(p)),
  trend: (p) => get('/market-prices/trend', clean(p)),
  compare: (p) => get('/market-prices/compare', clean(p)),
  create: (b) => post('/market-prices', b),
  update: (id, b) => put(`/market-prices/${id}`, b),
  remove: (id) => del(`/market-prices/${id}`),
};
export const advisoriesApi = {
  list: (p) => get('/advisories', clean(p)),
  manage: (p) => get('/advisories/manage', clean(p)),
  get: (id) => get(`/advisories/${id}`),
  create: (b) => post('/advisories', b),
  update: (id, b) => put(`/advisories/${id}`, b),
  remove: (id) => del(`/advisories/${id}`),
};
export const weatherApi = {
  locations: () => get('/weather/locations'),
  current: (location) => get('/weather/current', { location }),
  forecast: (location) => get('/weather/forecast', { location }),
};
export const inquiriesApi = {
  list: (p) => get('/inquiries', clean(p)),
  create: (b) => post('/inquiries', b),
  update: (id, b) => put(`/inquiries/${id}`, b),
  remove: (id) => del(`/inquiries/${id}`),
};
export const announcementsApi = {
  list: () => get('/announcements'),
  manage: () => get('/announcements/manage'),
  create: (b) => post('/announcements', b),
  update: (id, b) => put(`/announcements/${id}`, b),
  remove: (id) => del(`/announcements/${id}`),
};
export const notificationsApi = {
  list: () => get('/notifications'),
  read: (id) => put(`/notifications/${id}/read`),
  readAll: () => put('/notifications/read-all'),
};
export const dashboardApi = { get: () => get('/dashboard'), reports: () => get('/dashboard/reports') };
export const uploadApi = {
  image: (file) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post('/uploads', fd).then((r) => r.data.data.url);
  },
};
