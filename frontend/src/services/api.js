import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 15000 });

// Attach the JWT to every request
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// If the token is rejected, log the user out
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(err);
  }
);

// Best error text from a failed request
export const errMsg = (e) =>
  e.response?.data?.errors?.[0]?.message || e.response?.data?.message ||
  (e.code === 'ECONNABORTED' ? 'Request timed out' : e.message === 'Network Error' ? 'Cannot reach the server' : e.message) ||
  'Something went wrong';

// { fieldName: message } from a validation error response
export const fieldErrors = (e) =>
  Object.fromEntries((e.response?.data?.errors || []).map((x) => [x.field, x.message]));

export default api;
