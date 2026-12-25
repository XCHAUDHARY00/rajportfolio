import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'https://rajportfolio-eqaw.vercel.app';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Remove credentials persisted by the previous login flow.
try {
  localStorage.removeItem('admin_token');
} catch {
  // The public site also works in browsers that block storage.
}
api.interceptors.request.use((config) => {
  if (config.url === '/api/auth/session' || ['post', 'put', 'patch', 'delete'].includes(config.method) &&
      !['/api/auth/login', '/api/contact'].includes(config.url)) {
    const token = sessionStorage.getItem('admin_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

